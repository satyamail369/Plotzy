-- Dhathriva Contact Us messages. Safe to run in Supabase SQL Editor.
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 254),
  phone text,
  subject text not null check (char_length(subject) between 1 and 150),
  message text not null check (char_length(message) between 10 and 5000),
  status text not null default 'new',
  created_at timestamptz not null default now()
);

-- Also supports projects where the table was created earlier without status.
alter table public.contact_messages
  add column if not exists status text not null default 'new';

alter table public.contact_messages enable row level security;
grant insert on public.contact_messages to anon, authenticated;

drop policy if exists "Anyone can submit contact message" on public.contact_messages;
drop policy if exists "Anyone can submit contact messages" on public.contact_messages;
create policy "Anyone can submit contact messages"
  on public.contact_messages for insert to anon, authenticated
  with check (true);

notify pgrst, 'reload schema';
