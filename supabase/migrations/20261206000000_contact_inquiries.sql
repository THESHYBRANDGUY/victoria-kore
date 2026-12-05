create table public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 120),
  email text not null check (length(trim(email)) between 3 and 254),
  phone text not null check (length(trim(phone)) between 1 and 40),
  message text not null check (length(trim(message)) between 1 and 5000),
  status text not null default 'new'
    check (status in ('new', 'contacted', 'booked', 'closed')),
  created_at timestamptz not null default now()
);

alter table public.contact_inquiries enable row level security;

revoke all on table public.contact_inquiries from anon, authenticated;
grant insert (name, email, phone, message)
  on table public.contact_inquiries to anon;

create policy "Public can submit contact enquiries"
  on public.contact_inquiries
  for insert
  to anon
  with check (true);
