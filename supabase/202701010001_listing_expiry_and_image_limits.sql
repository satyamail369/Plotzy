-- Dhathriva: listings expire 20 days after posting; records/images are retained.
-- Run this migration in Supabase SQL Editor before deploying the application.

ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS expires_at timestamptz;

-- Existing listings use their original posting timestamp as the expiry baseline.
UPDATE public.properties
SET expires_at = created_at + interval '20 days'
WHERE expires_at IS NULL;

ALTER TABLE public.properties
  ALTER COLUMN expires_at SET DEFAULT (now() + interval '20 days');

-- Public users can only see active listings that have not expired.
DROP POLICY IF EXISTS "active properties public read" ON public.properties;
CREATE POLICY "active properties public read"
ON public.properties FOR SELECT TO anon, authenticated
USING (status = 'active' AND expires_at > now());

-- Property images are public only while their parent listing is active and unexpired.
DROP POLICY IF EXISTS "public read active property images" ON public.property_images;
CREATE POLICY "public read active property images"
ON public.property_images FOR SELECT TO anon, authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.properties p
    WHERE p.id = property_id
      AND p.status = 'active'
      AND p.expires_at > now()
  )
);

CREATE INDEX IF NOT EXISTS properties_expiry_idx
  ON public.properties(status, expires_at);

-- Enforce the 2 MB limit and accepted formats at Supabase Storage level.
UPDATE storage.buckets
SET file_size_limit = 2097152,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp']
WHERE id = 'property-images';

-- A daily database job is not required for visibility: expired listings are
-- excluded immediately by RLS and public queries. Their rows and image files
-- remain stored, and owners can still access their own listing records.

-- Enforce the per-listing photo count in the database as well as the UI.
CREATE OR REPLACE FUNCTION public.enforce_property_image_limit()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  current_count integer;
BEGIN
  SELECT count(*) INTO current_count
  FROM public.property_images
  WHERE property_id = NEW.property_id;

  IF current_count >= 4 THEN
    RAISE EXCEPTION 'A property can have a maximum of 4 photos';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS property_image_limit_trigger ON public.property_images;
CREATE TRIGGER property_image_limit_trigger
BEFORE INSERT ON public.property_images
FOR EACH ROW EXECUTE FUNCTION public.enforce_property_image_limit();
