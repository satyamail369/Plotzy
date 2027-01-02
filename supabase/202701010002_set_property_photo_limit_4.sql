-- Dhathriva: reduce the maximum number of photos per property from 20 to 4.
-- Run this migration in Supabase SQL Editor if migration 001 was already applied.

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
