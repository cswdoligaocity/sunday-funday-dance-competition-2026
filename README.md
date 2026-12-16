# Sunday Funday Dance Competition 2026

React + Vite + Supabase registration portal with an authenticated competition admin dashboard.

## Published URLs
- Registration: https://cswdoligaocity.online/sundayfundaydancecompetition/
- Admin: https://cswdoligaocity.online/sundayfundaydancecompetition/#admin

## Changes in this revision
- Registration now has three steps: Group Information, Participant Roster, and Review & Consent.
- Removed the audition video URL field and all video-link display/export features.
- Removed the General Mechanics navigation button and in-page mechanics modal.
- Added an admin-only Delete All Registrations action with two confirmation steps. It calls a server-side Supabase RPC and removes participant records and applications together.

## IMPORTANT: Supabase database update required
Before deploying this version, run the SQL in `supabase/admin_delete_all_registrations.sql` in the Supabase SQL Editor.

The registration RPC `public.submit_competition_application(jsonb)` must also be updated to stop requiring `audition_video_link`. The existing function definition was not included in the project ZIP. Retrieve it with:

```sql
SELECT pg_get_functiondef(
  'public.submit_competition_application(jsonb)'::regprocedure
);
```

Share the complete result so the exact function can be revised safely. Until that server-side change is made, the new registration form may be rejected by the old RPC validation.

## Deployment
The existing GitHub Actions workflow and Vite base path are retained. Replace the repository files with this ZIP's contents, commit to `main`, and wait for the GitHub Pages workflow to succeed.

Required GitHub repository secrets:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
