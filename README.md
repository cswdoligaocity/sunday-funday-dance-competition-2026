# Sunday Funday Dance Competition 2026

React + Vite + Supabase registration portal with an authenticated competition admin dashboard and three-step registration form for Hip-Hop and TikTok Mashup Dance. Each group must have exactly 10 members: exactly 2 members aged 7–12 and the remaining 8 aged 13 or older.

## Published URLs

- Registration: https://cswdoligaocity.online/sundayfundaydancecompetition/
- Admin: https://cswdoligaocity.online/sundayfundaydancecompetition/#admin
- The domain root redirects to the registration portal.

## GitHub Pages deployment

The GitHub Actions workflow builds the Vite app with the base path `/sundayfundaydancecompetition/`, publishes the app inside that directory, retains the custom-domain `CNAME` file at the published root, and creates a root redirect page.

Repository secrets required:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Do not add a `CNAME` file under `public/`; the workflow creates it at the published root.

## Local development

1. Install Node.js LTS.
2. Create a `.env` file with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Run `npm install`.
4. Run `npm run dev`.
5. Run `npm run build` to verify a production build.

## Competition mechanics pop-up and admin editing

1. In Supabase Dashboard, open **SQL Editor**.
2. Open `supabase-competition-mechanics.sql` from this project, copy all its contents, paste into SQL Editor, and run it once.
3. Deploy the updated project to GitHub Pages.
4. Applicants will see the official mechanics in a pop-up before the registration fields. They must click **OK — I HAVE READ THE MECHANICS** to proceed.
5. Admins can sign in, edit the mechanics in **Edit Competition Mechanics**, and click **Save and publish mechanics**. The updated text is then shown to new visitors in the registration pop-up.

The mechanics are stored in Supabase table `competition_mechanics`. Public visitors have read-only access; insert/update access is restricted by `public.is_competition_admin()`.


## Registration form update: group information only

The public form now has two steps: Group Information and Review & Consent. It no longer asks applicants to add individual member names, birth dates, or addresses. Applicants declare that the group has exactly 10 members, all are at least 7 years old, and at least 2 are aged 7–12. The remaining members may also be 7–12 or older; there is no upper age limit.

IMPORTANT BACKEND NOTE: The frontend sends `member_count`, `minimum_age`, and `minimum_members_age_7_12` in the RPC payload and no longer sends a `participants` array. The existing Supabase `submit_competition_application(jsonb)` function may still require a 10-row `participants` array. Before deploying this version for live registrations, update that RPC function to accept the group-level eligibility declaration and insert the application without individual participant rows. Retrieve the current function definition in Supabase SQL Editor with:

```sql
SELECT pg_get_functiondef('public.submit_competition_application(jsonb)'::regprocedure);
```

Do not fabricate participant records. The Admin Dashboard has been changed to show the declared group size and age requirements rather than individual participant records.
