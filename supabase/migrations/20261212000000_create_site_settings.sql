-- JM VISUALS public theme settings
-- Public visitors can read the single public theme row. Only allowlisted admins can write it.
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

revoke all privileges on public.site_settings from public, anon, authenticated;
grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Portfolio admins can insert site settings" on public.site_settings;
create policy "Portfolio admins can insert site settings"
  on public.site_settings for insert
  to authenticated
  with check ((select public.is_portfolio_admin()));

drop policy if exists "Portfolio admins can update site settings" on public.site_settings;
create policy "Portfolio admins can update site settings"
  on public.site_settings for update
  to authenticated
  using ((select public.is_portfolio_admin()))
  with check ((select public.is_portfolio_admin()));

insert into public.site_settings (key, value)
values ('public_theme', '{"accentColor":"#C8F635","backgroundColor":"#080B13","animations":true}'::jsonb)
on conflict (key) do nothing;
