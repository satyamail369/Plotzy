-- Dhathriva Site Visit improvements
-- Run in Supabase SQL Editor after the existing schema.sql and phase3-migration.sql.

-- Confirm that no buyer already has multiple active requests for the same property.
-- If this query returns rows, review/cancel the duplicate requests before creating the index.
select property_id, buyer_id, count(*) as active_request_count
from public.site_visits
where status in ('pending', 'accepted', 'proposed')
group by property_id, buyer_id
having count(*) > 1;

-- Prevent duplicate active visit requests for the same buyer/property, including race conditions.
create unique index if not exists site_visits_one_active_request_per_buyer_property
on public.site_visits(property_id, buyer_id)
where status in ('pending', 'accepted', 'proposed');

-- Ensure authenticated users have the table privileges required by the RLS policies.
grant select, insert, update on public.site_visits to authenticated;

-- Allow the buyer to accept the seller's proposed alternative appointment time.
drop policy if exists "Buyer accepts proposed visit time" on public.site_visits;
create policy "Buyer accepts proposed visit time" on public.site_visits
for update to authenticated
using (buyer_id = auth.uid() and status = 'proposed')
with check (buyer_id = auth.uid() and status = 'accepted');
