-- The admin edits the front of Explore on screen and saves the whole selection at once: order, notes, additions
-- and removals in one transaction. The one-action functions (pin, unpin, move, note) stay for older deployments.
CREATE OR REPLACE FUNCTION public.admin_save_picks(p_picks JSONB, p_section TEXT DEFAULT 'front')
RETURNS VOID
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  max_picks CONSTANT INTEGER := 6;
  plan_ids UUID[];
BEGIN
  IF NOT (SELECT public.is_admin()) THEN RAISE EXCEPTION 'forbidden' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_picks IS NULL OR jsonb_typeof(p_picks) <> 'array' THEN
    RAISE EXCEPTION 'invalid_picks' USING ERRCODE = 'check_violation';
  END IF;
  IF jsonb_array_length(p_picks) > max_picks THEN
    RAISE EXCEPTION 'too_many_picks' USING ERRCODE = 'check_violation';
  END IF;

  -- Two saves of the same section run one after the other.
  PERFORM pg_advisory_xact_lock(hashtext('explore_picks:' || p_section));

  SELECT COALESCE(array_agg((t.item ->> 'planId')::UUID ORDER BY t.ord), '{}') INTO plan_ids
  FROM jsonb_array_elements(p_picks) WITH ORDINALITY AS t(item, ord);

  IF (SELECT count(DISTINCT x) FROM unnest(plan_ids) AS x) <> cardinality(plan_ids) THEN
    RAISE EXCEPTION 'invalid_picks' USING ERRCODE = 'check_violation';
  END IF;

  -- A plan that is already pinned may stay even if it is no longer public; a new one must be public.
  IF EXISTS (
    SELECT 1 FROM unnest(plan_ids) AS x
    WHERE NOT EXISTS (SELECT 1 FROM public.explore_picks k WHERE k.section = p_section AND k.plan_id = x)
      AND NOT EXISTS (
        SELECT 1 FROM public.flight_plans f
        WHERE f.id = x AND f.visibility = 'public' AND f.moderation_status = 'ok' AND f.status = 'exported'
      )
  ) THEN RAISE EXCEPTION 'plan_not_public' USING ERRCODE = 'check_violation'; END IF;

  DELETE FROM public.explore_picks k WHERE k.section = p_section AND k.plan_id <> ALL (plan_ids);

  INSERT INTO public.explore_picks (section, plan_id, position, note, created_by)
  SELECT p_section, (t.item ->> 'planId')::UUID, (t.ord - 1)::INTEGER,
         NULLIF(LEFT(btrim(COALESCE(t.item ->> 'note', '')), 160), ''), (SELECT auth.uid())
  FROM jsonb_array_elements(p_picks) WITH ORDINALITY AS t(item, ord)
  ON CONFLICT (section, plan_id) DO UPDATE SET position = EXCLUDED.position, note = EXCLUDED.note;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.admin_save_picks(JSONB, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_save_picks(JSONB, TEXT) TO authenticated;

-- Rollback: DROP FUNCTION public.admin_save_picks(JSONB, TEXT);
