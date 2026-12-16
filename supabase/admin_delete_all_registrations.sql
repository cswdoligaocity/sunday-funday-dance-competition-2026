-- Sunday Funday: secure administrator-only deletion of all registrations.
-- Run this in the Supabase SQL Editor as the project owner.

CREATE OR REPLACE FUNCTION public.admin_delete_all_competition_registrations()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_admin_id uuid := auth.uid();
  v_participants_deleted integer := 0;
  v_applications_deleted integer := 0;
BEGIN
  IF v_admin_id IS NULL OR NOT EXISTS (
    SELECT 1
    FROM public.admin_users au
    WHERE au.user_id = v_admin_id
  ) THEN
    RAISE EXCEPTION 'Not authorized to delete competition registrations'
      USING ERRCODE = '42501';
  END IF;

  DELETE FROM public.participants;
  GET DIAGNOSTICS v_participants_deleted = ROW_COUNT;

  DELETE FROM public.applications;
  GET DIAGNOSTICS v_applications_deleted = ROW_COUNT;

  RETURN jsonb_build_object(
    'participants_deleted', v_participants_deleted,
    'applications_deleted', v_applications_deleted
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_delete_all_competition_registrations() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_delete_all_competition_registrations() FROM anon;
GRANT EXECUTE ON FUNCTION public.admin_delete_all_competition_registrations() TO authenticated;
