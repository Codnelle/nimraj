-- The reply card writes here. Guests can only add a reply: there is no read,
-- update or delete for the public key. Read replies in the Supabase dashboard.
create table if not exists public.rsvps (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name       text not null check (char_length(name) between 1 and 120),
  guests     smallint not null check (guests between 1 and 10),
  day1       boolean not null default false,
  day2       boolean not null default false,
  food       text not null check (food in ('vegetarian', 'non-veg', 'Jain')),
  note       text check (note is null or char_length(note) <= 1000),
  constraint rsvps_some_day check (day1 or day2)
);

alter table public.rsvps enable row level security;

drop policy if exists "guests can reply" on public.rsvps;
create policy "guests can reply" on public.rsvps
  for insert to anon
  with check (true);

revoke all on public.rsvps from anon;
grant insert on public.rsvps to anon;
