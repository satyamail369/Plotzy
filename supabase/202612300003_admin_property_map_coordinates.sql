-- Ensure every property can store a precise map location.
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;

-- Helps map/search pages find listings with known coordinates.
CREATE INDEX IF NOT EXISTS properties_coordinates_idx
  ON public.properties (latitude, longitude)
  WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

-- Admin updates are protected by the existing "Admins can update listing review status"
-- RLS policy created in phase2-migration.sql. No public update permission is added here.
