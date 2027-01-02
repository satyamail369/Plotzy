-- Dhathriva property verification workflow. Run after the existing schema and phase 2 migrations.
alter table public.properties
  add column if not exists verified_by uuid references public.profiles(id),
  add column if not exists verified_at timestamptz,
  add column if not exists verification_note text;

-- Only authenticated admins can mark active listings as verified through the app's
-- server action. Existing admin update RLS policy from phase2-migration.sql applies.
-- Owners cannot set verification fields through the owner update policy.

create index if not exists properties_verification_queue_idx
  on public.properties(status, is_verified, created_at desc);

-- Protect verification metadata from owner-side edits. The admin helper is
-- defined by phase2-migration.sql and is evaluated server-side in PostgreSQL.
create or replace function public.guard_property_verification_fields()
returns trigger language plpgsql set search_path = public as $$
begin
  if coalesce(auth.role(), '') <> 'service_role'
     and not public.is_smartproperty_admin()
     and (new.is_verified is distinct from old.is_verified
       or new.verified_by is distinct from old.verified_by
       or new.verified_at is distinct from old.verified_at
       or new.verification_note is distinct from old.verification_note) then
    raise exception 'Only an administrator can change property verification details';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_property_verification_fields_trigger on public.properties;
create trigger guard_property_verification_fields_trigger
before update on public.properties
for each row execute function public.guard_property_verification_fields();
