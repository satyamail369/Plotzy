DHATHRIVA — PERMANENT PROPERTY REMOVAL

1. Run supabase/202701020001_permanent_seller_property_deletion.sql in Supabase SQL Editor.
2. Deploy this project.
3. Sellers can use Remove listing from My Properties and the My property listings section of the dashboard.
4. The confirmation explains that removal is permanent and a new listing is required to advertise again.
5. The app removes property-images Storage objects first, then deletes the property row. The property_images metadata and saved_properties references cascade. Enquiry and site-visit rows are retained with property_title snapshots and NULL property_id values.

Storage note: the existing upload policy requires uploaded objects to be stored under a first-level folder matching the seller auth UUID. This matches the project's established storage policy. If any legacy image was uploaded under a different path, the storage removal call will fail safely and the property row will not be deleted.
