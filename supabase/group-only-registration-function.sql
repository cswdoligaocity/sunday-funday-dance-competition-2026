-- Sunday Funday 2026: Group-information-only registration
-- Run this script in Supabase SQL Editor after deploying the matching frontend.
-- No individual participant rows are created. The group declares its eligibility.

CREATE OR REPLACE FUNCTION public.submit_competition_application(p_data jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_application_id uuid;
    v_reference text;
    v_category text;
    v_member_count integer;
BEGIN
    v_category := p_data->>'category';

    IF v_category NOT IN (
        'Hip-Hop Competition',
        'TikTok Mashup Dance Competition'
    ) THEN
        RAISE EXCEPTION 'Please select a valid competition category';
    END IF;

    -- The group-only form submits a declared count, not an individual roster.
    v_member_count := NULLIF(p_data->>'member_count', '')::integer;
    IF v_member_count IS DISTINCT FROM 10 THEN
        RAISE EXCEPTION 'Each group must have exactly 10 members';
    END IF;

    IF coalesce(NULLIF(p_data->>'minimum_age','')::integer, 0) < 7 THEN
        RAISE EXCEPTION 'All group members must be at least 7 years old';
    END IF;

    IF coalesce(NULLIF(p_data->>'minimum_members_age_7_12','')::integer, 0) < 2 THEN
        RAISE EXCEPTION 'At least 2 group members must be aged 7–12';
    END IF;

    IF coalesce(trim(p_data->>'team_name'), '') = ''
       OR coalesce(trim(p_data->>'representative_name'), '') = ''
       OR coalesce(trim(p_data->>'contact_number'), '') = ''
       OR coalesce(trim(p_data->>'email'), '') = ''
       OR coalesce(trim(p_data->>'city_municipality'), '') = ''
       OR coalesce(trim(p_data->>'barangay'), '') = '' THEN
        RAISE EXCEPTION 'Please complete all required group information fields';
    END IF;

    IF coalesce((p_data->>'eligibility_confirmed')::boolean, false) = false
       OR coalesce((p_data->>'privacy_acknowledged')::boolean, false) = false
       OR coalesce((p_data->>'guardian_consent')::boolean, false) = false THEN
        RAISE EXCEPTION 'Required eligibility, privacy, or parent/guardian confirmations are missing';
    END IF;

    IF coalesce((p_data->>'previous_champion')::boolean, false) THEN
        RAISE EXCEPTION 'Previous champions are not eligible';
    END IF;

    v_reference := 'SFD26-' ||
        upper(substr(replace(pg_catalog.gen_random_uuid()::text, '-', ''), 1, 8));

    INSERT INTO public.applications (
        reference_number,
        category,
        team_name,
        coach_name,
        representative_name,
        contact_number,
        email,
        representative_address,
        province,
        city_municipality,
        barangay,
        members,
        audition_video_link,
        eligibility_confirmed,
        previous_champion,
        guardian_consent,
        privacy_acknowledged,
        photo_video_consent,
        status
    )
    VALUES (
        v_reference,
        v_category,
        trim(p_data->>'team_name'),
        NULL,
        trim(p_data->>'representative_name'),
        trim(p_data->>'contact_number'),
        lower(trim(p_data->>'email')),
        concat(trim(p_data->>'barangay'), ', ', trim(p_data->>'city_municipality'), ', Albay'),
        'Albay',
        trim(p_data->>'city_municipality'),
        trim(p_data->>'barangay'),
        '[]'::jsonb,
        NULL,
        true,
        false,
        true,
        true,
        coalesce((p_data->>'photo_video_consent')::boolean, false),
        'Pending'
    )
    RETURNING id INTO v_application_id;

    -- Intentionally no INSERT into public.participants: registration is group-only.

    RETURN jsonb_build_object(
        'success', true,
        'reference_number', v_reference
    );
END;
$function$;

-- Ensure the public registration page can invoke the function.
GRANT EXECUTE ON FUNCTION public.submit_competition_application(jsonb) TO anon, authenticated;
