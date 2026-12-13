-- Admins may publish plans converted from FlightRadar24 or FlightAware files, after ticking the same declaration as
-- an Imported plan (recorded in plan_declarations). Everyone else is refused as before. AeroHub stays unpublishable.
-- The shareable set and is_tracker_derived() are unchanged, so copies and runway guides keep their mark.
-- Safe to run before the app code: until then the interface offers nothing new. Nothing is deleted.

-- 1. The exception, in one place -------------------------------------------------------------------------------------
-- About the plan's OWNER (not the caller), so the guard trigger can use it whatever writes the row. An admin who still
-- has to change the temporary password is not an admin, as in is_admin().
CREATE OR REPLACE FUNCTION public.admin_may_publish(p_owner_id UUID, p_origin_sources TEXT[])
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT cardinality(COALESCE(p_origin_sources, '{}'::TEXT[])) > 0
         AND p_origin_sources <@ (public.shareable_sources() || ARRAY['FlightRadar24', 'FlightAware']::TEXT[])
         AND EXISTS (
           SELECT 1 FROM public.profiles p
           WHERE p.id = p_owner_id AND p.role = 'admin' AND NOT p.must_change_password
         );
$$;
REVOKE EXECUTE ON FUNCTION public.admin_may_publish(UUID, TEXT[]) FROM PUBLIC, anon, authenticated;

-- 2. set_plan_visibility: same as 20261019000000, plus the exception ---------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_plan_visibility(p_plan_id UUID, p_visibility TEXT, p_declaration_key TEXT DEFAULT NULL)
RETURNS TABLE (public_id TEXT, visibility TEXT)
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  uid UUID := (SELECT auth.uid());
  plan public.flight_plans%ROWTYPE;
  parent_hash TEXT;
  publications INTEGER;
  max_publications CONSTANT INTEGER := 20;
  tracker BOOLEAN;
  declares BOOLEAN;
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'not_signed_in' USING ERRCODE = '28000';
  END IF;
  IF p_visibility NOT IN ('private', 'public') THEN
    RAISE EXCEPTION 'invalid_visibility' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO plan FROM public.flight_plans f WHERE f.id = p_plan_id AND f.user_id = uid FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'plan_not_found' USING ERRCODE = 'P0002';
  END IF;
  IF plan.status <> 'exported' THEN
    RAISE EXCEPTION 'plan_not_exported: only an exported flight plan can be made public' USING ERRCODE = 'check_violation';
  END IF;
  tracker := public.is_tracker_derived(plan.origin_sources);
  -- What needs the owner's declaration: a file of unknown origin, and (admins only get this far) a tracker's.
  declares := tracker OR 'Imported' = ANY (plan.origin_sources);

  IF p_visibility = 'public' THEN
    IF tracker AND NOT public.admin_may_publish(uid, plan.origin_sources) THEN
      RAISE EXCEPTION 'tracker_derived: only a flight plan that does not come from a tracker export can be published' USING ERRCODE = 'check_violation';
    END IF;
    IF declares AND plan.visibility <> 'public' AND p_declaration_key IS NULL THEN
      RAISE EXCEPTION 'declaration_required: confirm you have the right to share this flight plan' USING ERRCODE = 'check_violation';
    END IF;
    IF EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = uid AND p.publishing_blocked) THEN
      RAISE EXCEPTION 'publishing_blocked' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF plan.is_fork AND plan.forked_from_id IS NOT NULL THEN
      SELECT o.waypoints_hash INTO parent_hash FROM public.flight_plans o WHERE o.id = plan.forked_from_id;
      IF parent_hash IS NOT NULL AND parent_hash = COALESCE(plan.waypoints_hash, public.plan_waypoints_hash(plan.waypoints)) THEN
        RAISE EXCEPTION 'unchanged_fork: change the route before publishing it' USING ERRCODE = 'check_violation';
      END IF;
    END IF;
    IF plan.visibility <> 'public' THEN
      SELECT count(*) INTO publications
      FROM public.plan_publication_log l WHERE l.user_id = uid AND l.at > NOW() - INTERVAL '24 hours';
      IF publications >= max_publications THEN
        RAISE EXCEPTION 'rate_limited: too many publications today' USING ERRCODE = 'check_violation';
      END IF;
      INSERT INTO public.plan_publication_log (user_id, plan_id) VALUES (uid, plan.id);
      IF declares THEN
        -- Same transaction as the publish: if this fails, so does the publish.
        INSERT INTO public.plan_declarations (plan_id, user_id, wording_key, origin_sources)
        VALUES (plan.id, uid, p_declaration_key, plan.origin_sources);
      END IF;
    END IF;
  END IF;

  UPDATE public.flight_plans f
  SET visibility = p_visibility,
      public_id = CASE WHEN p_visibility = 'private' THEN f.public_id ELSE COALESCE(f.public_id, public.generate_public_id()) END,
      published_at = CASE WHEN p_visibility = 'public' THEN COALESCE(f.published_at, NOW()) ELSE NULL END,
      featured = CASE WHEN p_visibility = 'public' THEN f.featured ELSE FALSE END,
      import_declared_at = CASE
        WHEN p_visibility = 'private' THEN NULL
        WHEN declares AND f.visibility <> 'public' THEN NOW()
        ELSE f.import_declared_at END,
      distance_nm = COALESCE(f.distance_nm, public.plan_distance_nm(f.waypoints)),
      max_altitude_ft = COALESCE(f.max_altitude_ft, public.plan_max_altitude_ft(f.waypoints)),
      waypoints_hash = COALESCE(f.waypoints_hash, public.plan_waypoints_hash(f.waypoints))
  WHERE f.id = plan.id
  RETURNING f.public_id, f.visibility INTO public_id, visibility;

  RETURN NEXT;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.set_plan_visibility(UUID, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_plan_visibility(UUID, TEXT, TEXT) TO authenticated;

-- 3. The guard: same as 20261018000100, plus the exception ---------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.flight_plans_origin_guard()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  parent_sources TEXT[];
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.origin_sources := public.merge_origin_sources(NEW.origin_sources, ARRAY[NEW.source]);
    IF NEW.forked_from_id IS NOT NULL THEN
      SELECT o.origin_sources INTO parent_sources FROM public.flight_plans o WHERE o.id = NEW.forked_from_id;
      NEW.origin_sources := public.merge_origin_sources(NEW.origin_sources, parent_sources);
    END IF;
  ELSE
    NEW.origin_sources := public.merge_origin_sources(public.merge_origin_sources(OLD.origin_sources, NEW.origin_sources), ARRAY[NEW.source]);
  END IF;

  IF NEW.visibility = 'public'
     AND (TG_OP = 'INSERT' OR OLD.visibility IS DISTINCT FROM 'public' OR NEW.origin_sources IS DISTINCT FROM OLD.origin_sources) THEN
    IF public.is_tracker_derived(NEW.origin_sources) AND NOT public.admin_may_publish(NEW.user_id, NEW.origin_sources) THEN
      RAISE EXCEPTION 'tracker_derived: only a flight plan that does not come from a tracker export can be published'
        USING ERRCODE = 'check_violation';
    END IF;
    IF (public.is_tracker_derived(NEW.origin_sources) OR 'Imported' = ANY (NEW.origin_sources)) AND NEW.import_declared_at IS NULL THEN
      RAISE EXCEPTION 'declaration_required: confirm you have the right to share this flight plan'
        USING ERRCODE = 'check_violation';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.flight_plans_origin_guard() FROM PUBLIC, anon, authenticated;

-- Rollback: re-create set_plan_visibility from 20261019000000 and flight_plans_origin_guard from 20261018000100, then
-- DROP FUNCTION public.admin_may_publish(UUID, TEXT[]). Plans an admin already published stay public: make them
-- private first if they must go.
