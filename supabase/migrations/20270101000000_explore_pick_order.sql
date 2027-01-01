-- Fix: the Up and Down arrows of the admin Explore page could do nothing.
--
-- Deleting a pinned plan removes its pick (ON DELETE CASCADE) without closing the gap in `position`. The next pin then
-- took position = number of picks, which could already be in use. admin_move_pick only swapped with a pick exactly one
-- position away, so across a gap or a duplicate it returned without an error and nothing moved.
--
-- Function replacements plus a one-time renumbering. Grants are kept by CREATE OR REPLACE. Safe to run twice.

-- 1. Renumber the existing picks 0, 1, 2... in each section, keeping their order -----------------------------------
UPDATE public.explore_picks k SET position = r.rn
FROM (
  SELECT x.id, (row_number() OVER (PARTITION BY x.section ORDER BY x.position, x.created_at, x.id) - 1)::INTEGER AS rn
  FROM public.explore_picks x
) r
WHERE k.id = r.id AND k.position <> r.rn;

-- 2. Move: renumber first, so the neighbour is always one position away ---------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_move_pick(p_pick_id UUID, p_direction INTEGER)
RETURNS VOID
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  me public.explore_picks;
  neighbour public.explore_picks;
BEGIN
  IF NOT (SELECT public.is_admin()) THEN RAISE EXCEPTION 'forbidden' USING ERRCODE = 'insufficient_privilege'; END IF;
  SELECT * INTO me FROM public.explore_picks k WHERE k.id = p_pick_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'pick_not_found' USING ERRCODE = 'P0002'; END IF;

  UPDATE public.explore_picks k SET position = r.rn
  FROM (
    SELECT x.id, (row_number() OVER (ORDER BY x.position, x.created_at, x.id) - 1)::INTEGER AS rn
    FROM public.explore_picks x WHERE x.section = me.section
  ) r
  WHERE k.id = r.id AND k.position <> r.rn;

  SELECT * INTO me FROM public.explore_picks k WHERE k.id = p_pick_id;
  SELECT * INTO neighbour FROM public.explore_picks k
  WHERE k.section = me.section AND k.position = me.position + SIGN(p_direction)::INTEGER;
  IF NOT FOUND THEN RETURN; END IF;
  UPDATE public.explore_picks k SET position = CASE WHEN k.id = me.id THEN neighbour.position ELSE me.position END
  WHERE k.id IN (me.id, neighbour.id);
END;
$$;

-- 3. Pin: go after the last pick, even when there is a gap -----------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_pin_plan(p_plan_id UUID, p_note TEXT DEFAULT NULL, p_section TEXT DEFAULT 'front')
RETURNS UUID
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  result UUID;
  taken INTEGER;
  next_position INTEGER;
  max_picks CONSTANT INTEGER := 6;
BEGIN
  IF NOT (SELECT public.is_admin()) THEN RAISE EXCEPTION 'forbidden' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.flight_plans f
    WHERE f.id = p_plan_id AND f.visibility = 'public' AND f.moderation_status = 'ok' AND f.status = 'exported'
  ) THEN RAISE EXCEPTION 'plan_not_public' USING ERRCODE = 'check_violation'; END IF;
  IF EXISTS (SELECT 1 FROM public.explore_picks k WHERE k.section = p_section AND k.plan_id = p_plan_id) THEN
    RAISE EXCEPTION 'already_pinned' USING ERRCODE = 'unique_violation';
  END IF;
  SELECT count(*), COALESCE(max(k.position) + 1, 0) INTO taken, next_position
  FROM public.explore_picks k WHERE k.section = p_section;
  IF taken >= max_picks THEN RAISE EXCEPTION 'too_many_picks' USING ERRCODE = 'check_violation'; END IF;

  INSERT INTO public.explore_picks (section, plan_id, position, note, created_by)
  VALUES (p_section, p_plan_id, next_position, NULLIF(LEFT(btrim(COALESCE(p_note, '')), 160), ''), (SELECT auth.uid()))
  RETURNING id INTO result;
  RETURN result;
END;
$$;

-- Rollback: run the admin_move_pick and admin_pin_plan definitions of 20261016000100_explore_front.sql again.
