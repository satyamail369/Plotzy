-- Dhathriva: save the mandatory contact number submitted during account registration.
-- Run this in Supabase SQL Editor before testing new registrations.

alter table public.profiles
  add column if not exists phone text;

-- Update the auth trigger so new profiles receive both full name and phone.
-- The role remains customer; users cannot choose or assign their own role.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    nullif(regexp_replace(coalesce(new.raw_user_meta_data->>'phone', ''), '[^0-9]', '', 'g'), ''),
    'customer'
  )
  on conflict (id) do update
    set full_name = excluded.full_name,
        phone = coalesce(excluded.phone, public.profiles.phone);

  return new;
end;
$$;

-- Existing accounts are not assigned invented phone numbers.
-- Ask existing users to add their number through the profile page or account update flow.
