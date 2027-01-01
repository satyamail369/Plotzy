-- Expose only whether an active listing was posted by an owner or agent.
-- This avoids making private profile names, phone numbers, or other fields public.
create or replace function public.get_public_listing_poster_role(p_owner_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select p.role::text
  from public.profiles p
  where p.id = p_owner_id
    and p.role in ('owner', 'agent')
    and exists (
      select 1
      from public.properties pr
      where pr.owner_id = p.id
        and pr.status = 'active'
    )
  limit 1;
$$;

revoke all on function public.get_public_listing_poster_role(uuid) from public;
grant execute on function public.get_public_listing_poster_role(uuid) to anon, authenticated;
