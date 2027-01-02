-- Permanent seller listing removal for Dhathriva.
-- Run this migration in Supabase SQL Editor before deploying the updated application.
-- Property image metadata and saved-property references cascade with the property.
-- Enquiry and site-visit records are retained with a title snapshot and a NULL property_id.

ALTER TABLE public.property_enquiries
  ADD COLUMN IF NOT EXISTS property_title TEXT;

UPDATE public.property_enquiries e
SET property_title = p.title
FROM public.properties p
WHERE e.property_id = p.id
  AND e.property_title IS NULL;

ALTER TABLE public.property_enquiries
  ALTER COLUMN property_id DROP NOT NULL;

ALTER TABLE public.site_visits
  ADD COLUMN IF NOT EXISTS property_title TEXT;

UPDATE public.site_visits v
SET property_title = p.title
FROM public.properties p
WHERE v.property_id = p.id
  AND v.property_title IS NULL;

ALTER TABLE public.site_visits
  ALTER COLUMN property_id DROP NOT NULL;

-- Replace the default cascading property foreign keys with SET NULL behaviour.
ALTER TABLE public.property_enquiries
  DROP CONSTRAINT IF EXISTS property_enquiries_property_id_fkey;
ALTER TABLE public.property_enquiries
  ADD CONSTRAINT property_enquiries_property_id_fkey
  FOREIGN KEY (property_id) REFERENCES public.properties(id) ON DELETE SET NULL;

ALTER TABLE public.site_visits
  DROP CONSTRAINT IF EXISTS site_visits_property_id_fkey;
ALTER TABLE public.site_visits
  ADD CONSTRAINT site_visits_property_id_fkey
  FOREIGN KEY (property_id) REFERENCES public.properties(id) ON DELETE SET NULL;

-- Allow a seller to permanently delete any of their own listings, regardless of status.
DROP POLICY IF EXISTS "owner delete own draft property" ON public.properties;
DROP POLICY IF EXISTS "owner delete own property" ON public.properties;
CREATE POLICY "owner delete own property"
  ON public.properties
  FOR DELETE
  TO authenticated
  USING (owner_id = auth.uid());

-- Property-image metadata rows are removed by ON DELETE CASCADE. Storage objects are
-- explicitly removed by the client before the property row is deleted; this policy
-- allows an owner to remove their own uploaded objects (folder = auth user UUID).
DROP POLICY IF EXISTS "Owners delete their own property photos" ON storage.objects;
CREATE POLICY "Owners delete their own property photos"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'property-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
