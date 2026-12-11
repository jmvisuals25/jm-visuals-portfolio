# JM VISUALS — Supabase Portfolio CMS setup

The admin interface is prepared, but it will not connect until you create your own Supabase project and configure it. No credentials have been added to this repository.

## 1. Create a Supabase project
1. Open https://supabase.com/dashboard and create a project.
2. Save the database password privately.
3. In Project Settings → API (or API Keys), copy the Project URL and the public anon/publishable key.

## 2. Create the database and image bucket
1. Open the project's SQL Editor.
2. Open `supabase-schema.sql` in this repository, copy its full contents, and run it.
3. The script creates the projects table, admin allow-list, public image bucket and Row Level Security policies.

## 3. Create your admin account
1. In Supabase → Authentication → Users, create an account for yourself.
2. Copy that user's UUID.
3. In SQL Editor, run the final commented INSERT statement from `supabase-schema.sql`, replacing the placeholder with your UUID.
4. Do not make public sign-up available. Only the account you explicitly allow-listed can write portfolio data.

## 4. Configure this website
1. Edit `supabase-config.js` on the redesign branch.
2. Replace `https://YOUR_PROJECT_ID.supabase.co` with your Project URL.
3. Replace `YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY` with the public anon/publishable key.
4. Never use the service_role key or any secret key in browser code.

## 5. Test
- Open `admin.html` on the preview/deployed site and sign in.
- Add a small test image, edit its title, change its order, then delete it.
- Check the public portfolio page after its dynamic gallery integration is enabled.
- Keep this branch separate until the CMS has been tested end-to-end.

## Security notes
- The public key is designed for browser use; Row Level Security is what protects the data.
- Admin writes are allowed only for user IDs in `public.admin_users`.
- Images are public because portfolio images are intended to appear on the public website. Upload, update and delete operations require an allow-listed authenticated admin.
- The browser never receives the service_role key.
- GitHub Pages is static hosting. Supabase provides authentication, database and image storage.

## Current status
The admin UI, database schema and public configuration template are prepared in the redesign branch. A real Supabase project, admin user and project keys are still required before live use.
