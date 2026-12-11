-- JM VISUALS Portfolio CMS — run this whole script in Supabase SQL Editor.
-- The browser uses only the public anon/publishable key. RLS protects all writes.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 100),
  category text not null check (category in ('graphic-design','typography','digital-products','social-media','video-editing')),
  image_path text not null,
  featured boolean not null default false,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists portfolio_projects_public_order_idx
  on public.portfolio_projects (published, sort_order, created_at);

alter table public.admin_users enable row level security;
alter table public.portfolio_projects enable row level security;

drop policy if exists "Admins can read own admin record" on public.admin_users;
create policy "Admins can read own admin record" on public.admin_users
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "Public can read published projects" on public.portfolio_projects;
create policy "Public can read published projects" on public.portfolio_projects
  for select to anon, authenticated using (published = true);

drop policy if exists "Admins can read all projects" on public.portfolio_projects;
create policy "Admins can read all projects" on public.portfolio_projects
  for select to authenticated using (
    exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );

drop policy if exists "Admins can insert projects" on public.portfolio_projects;
create policy "Admins can insert projects" on public.portfolio_projects
  for insert to authenticated with check (
    exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );

drop policy if exists "Admins can update projects" on public.portfolio_projects;
create policy "Admins can update projects" on public.portfolio_projects
  for update to authenticated using (
    exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  ) with check (
    exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );

drop policy if exists "Admins can delete projects" on public.portfolio_projects;
create policy "Admins can delete projects" on public.portfolio_projects
  for delete to authenticated using (
    exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-images', 'portfolio-images', true, 8388608, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 8388608,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Public can view portfolio images" on storage.objects;
create policy "Public can view portfolio images" on storage.objects
  for select to anon, authenticated using (bucket_id = 'portfolio-images');

drop policy if exists "Admins can upload portfolio images" on storage.objects;
create policy "Admins can upload portfolio images" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'portfolio-images'
    and (storage.foldername(name))[1] = auth.uid()::text
    and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );

drop policy if exists "Admins can update portfolio images" on storage.objects;
create policy "Admins can update portfolio images" on storage.objects
  for update to authenticated using (
    bucket_id = 'portfolio-images'
    and (storage.foldername(name))[1] = auth.uid()::text
    and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  ) with check (
    bucket_id = 'portfolio-images'
    and (storage.foldername(name))[1] = auth.uid()::text
    and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );

drop policy if exists "Admins can delete portfolio images" on storage.objects;
create policy "Admins can delete portfolio images" on storage.objects
  for delete to authenticated using (
    bucket_id = 'portfolio-images'
    and (storage.foldername(name))[1] = auth.uid()::text
    and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );

-- After creating your admin account in Supabase Authentication > Users,
-- copy that account's UUID and run:
-- insert into public.admin_users (user_id) values ('YOUR_AUTH_USER_UUID');
