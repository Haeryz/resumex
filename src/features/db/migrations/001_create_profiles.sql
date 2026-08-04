create table if not exists public.profiles (
  id uuid primary key,
  display_name text not null,
  headline text,
  created_at timestamptz not null default now()
);

insert into public.profiles (id, display_name, headline)
values (
  '00000000-0000-0000-0000-000000000001',
  'Resume Builder Demo',
  'Placeholder profile for database connectivity testing'
)
on conflict (id) do nothing;
