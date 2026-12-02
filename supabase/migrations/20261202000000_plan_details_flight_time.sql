-- The flight time of a plan can be edited from the dashboard (hours and minutes), even after the export, like the flight number,
-- the aircraft and the runways. It lives in our system only (the .fpl carries no flight time).
--
-- Replaces update_flight_plan_details() with a version that also takes the flight time, and lets the lock trigger accept a change
-- of flight_time_minutes inside that function only. Apply on STAGING first, then on PRODUCTION just before the release that uses it.
-- Needs 20261107000000_plan_details_and_admin_guides. Deploy order: this migration first, then the code.

CREATE OR REPLACE FUNCTION public.flight_plans_stamp_save()
RETURNS TRIGGER
LANGUAGE plpgsql SET search_path = ''
AS $$
BEGIN
  IF OLD.status = 'exported' THEN
    IF NEW.status IS DISTINCT FROM OLD.status
       OR NEW.user_id IS DISTINCT FROM OLD.user_id
       OR NEW.source IS DISTINCT FROM OLD.source
       OR (NEW.flight_number IS DISTINCT FROM OLD.flight_number AND COALESCE(current_setting('app.plan_details_edit', TRUE), '') <> 'on')
       OR NEW.origin_airport IS DISTINCT FROM OLD.origin_airport
       OR NEW.destination_airport IS DISTINCT FROM OLD.destination_airport
       OR NEW.origin_airport_name IS DISTINCT FROM OLD.origin_airport_name
       OR NEW.destination_airport_name IS DISTINCT FROM OLD.destination_airport_name
       OR NEW.waypoints IS DISTINCT FROM OLD.waypoints
       OR NEW.includes_branding IS DISTINCT FROM OLD.includes_branding
       OR (NEW.flight_time_minutes IS DISTINCT FROM OLD.flight_time_minutes AND COALESCE(current_setting('app.plan_details_edit', TRUE), '') <> 'on')
    THEN
      RAISE EXCEPTION 'flight_plan_locked: an exported flight plan can no longer be changed'
        USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.waypoints IS DISTINCT FROM OLD.waypoints OR NEW.status IS DISTINCT FROM OLD.status THEN
    NEW.created_at := NOW();
  END IF;
  RETURN NEW;
END;
$$;

DROP FUNCTION IF EXISTS public.update_flight_plan_details(UUID, TEXT, TEXT, TEXT, TEXT);

-- p_flight_time_minutes: whole minutes, 1 to 5999 (the table's CHECK), NULL to clear it.
CREATE OR REPLACE FUNCTION public.update_flight_plan_details(
  p_plan_id UUID,
  p_flight_number TEXT,
  p_aircraft TEXT,
  p_departure_runway TEXT,
  p_arrival_runway TEXT,
  p_flight_time_minutes INTEGER
)
RETURNS VOID
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  uid UUID := (SELECT auth.uid());
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not_signed_in' USING ERRCODE = '28000'; END IF;
  PERFORM set_config('app.plan_details_edit', 'on', TRUE);
  UPDATE public.flight_plans f
  SET flight_number = NULLIF(btrim(p_flight_number), ''),
      aircraft = NULLIF(btrim(p_aircraft), ''),
      departure_runway = NULLIF(btrim(p_departure_runway), ''),
      arrival_runway = NULLIF(btrim(p_arrival_runway), ''),
      flight_time_minutes = p_flight_time_minutes
  WHERE f.id = p_plan_id AND f.user_id = uid;
  IF NOT FOUND THEN RAISE EXCEPTION 'plan_not_found' USING ERRCODE = 'P0002'; END IF;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.update_flight_plan_details(UUID, TEXT, TEXT, TEXT, TEXT, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_flight_plan_details(UUID, TEXT, TEXT, TEXT, TEXT, INTEGER) TO authenticated;

-- Rollback: DROP FUNCTION public.update_flight_plan_details(UUID, TEXT, TEXT, TEXT, TEXT, INTEGER); recreate it and
-- flight_plans_stamp_save from 20261107000000_plan_details_and_admin_guides.sql.
