-- Fix: allow signed-in users to read, add, and remove their own saved properties.
-- Row Level Security remains enabled and the existing ownership policy remains in force.
grant select, insert, delete on table public.saved_properties to authenticated;
