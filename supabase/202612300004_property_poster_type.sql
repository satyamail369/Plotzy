-- Store who is posting each property listing (independent of account role).
alter table public.properties
  add column if not exists poster_type text not null default 'owner';

do $$ begin
  alter table public.properties
    add constraint properties_poster_type_check
    check (poster_type in ('owner', 'agent', 'others'));
exception when duplicate_object then null;
end $$;
