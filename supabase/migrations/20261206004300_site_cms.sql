create table public.site_content (
  page_slug text primary key check (
    page_slug in ('global', 'home', 'bio', 'music', 'watch', 'gallery', 'events', 'contact')
  ),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

revoke all on table public.site_content from anon, authenticated;
grant select on table public.site_content to anon, authenticated;
grant insert, update, delete on table public.site_content to authenticated;

create policy "Public can read published site content"
  on public.site_content
  for select
  to anon, authenticated
  using (true);

create policy "Site admins can manage site content"
  on public.site_content
  for all
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create function public.set_site_content_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_site_content_updated_at
  before update on public.site_content
  for each row
  execute function public.set_site_content_updated_at();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-media',
  'site-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Public can view site media"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'site-media');

create policy "Site admins can upload site media"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'site-media'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

create policy "Site admins can update site media"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'site-media'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    bucket_id = 'site-media'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

create policy "Site admins can delete site media"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'site-media'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- After creating the admin user in Authentication → Users, run this once,
-- replacing the email address with that user's email:
-- update auth.users
-- set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
-- where email = 'tobimiracle0@gmail.com';
