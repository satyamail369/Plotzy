"use client";

import { useCallback, useState } from "react";
import { MapLocationPicker } from "@/components/map-location-picker";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const amenitiesList = ["Parking", "Lift", "Security", "Power backup", "Water supply", "Garden", "Gym", "Swimming pool", "Road access", "Compound wall"];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const TARGET_IMAGE_BYTES = 250 * 1024;

// Resize and convert uploaded photos to WebP in the browser before sending them to Supabase.
async function compressPropertyImage(file: File): Promise<File> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error(`${file.name}: choose a JPG, PNG or WebP image.`);
  }

  const bitmap = await createImageBitmap(file);
  try {
    const maxDimension = 1600;
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error(`Could not process ${file.name}. Please try another image.`);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const toWebp = (quality: number) => new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error(`Could not compress ${file.name}.`)), "image/webp", quality);
    });

    let blob = await toWebp(0.78);
    for (const quality of [0.68, 0.58, 0.48, 0.38]) {
      if (blob.size <= TARGET_IMAGE_BYTES) break;
      blob = await toWebp(quality);
    }

    // If quality reduction is not enough, progressively reduce dimensions to approach the storage target.
    let currentWidth = canvas.width;
    let currentHeight = canvas.height;
    while (blob.size > TARGET_IMAGE_BYTES && Math.max(currentWidth, currentHeight) > 900) {
      currentWidth = Math.max(1, Math.round(currentWidth * 0.85));
      currentHeight = Math.max(1, Math.round(currentHeight * 0.85));
      canvas.width = currentWidth;
      canvas.height = currentHeight;
      const resizedContext = canvas.getContext("2d");
      if (!resizedContext) throw new Error(`Could not resize ${file.name}.`);
      resizedContext.drawImage(bitmap, 0, 0, currentWidth, currentHeight);
      blob = await toWebp(0.55);
    }

    if (blob.size > MAX_IMAGE_BYTES) {
      throw new Error(`${file.name}: the compressed image is still larger than 2 MB. Please choose a smaller image.`);
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "property-photo";
    return new File([blob], `${baseName}.webp`, { type: "image/webp", lastModified: Date.now() });
  } finally {
    bitmap.close();
  }
}

type Existing = { id: string; poster_type?: "owner" | "agent" | "others" | null; title: string; description: string | null; category: string; property_type: string; listing_type: string; price: number; area_value: number; area_unit: string; state: string; district?: string | null; city: string; locality: string | null; postal_code?: string | null; bedrooms: number | null; bathrooms: number | null; balconies?: number | null; furnishing_status?: string | null; facing: string | null; latitude?: number | null; longitude?: number | null; amenities?: string[] | null; };
export function PropertyForm({ initial }: { initial?: Existing }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState("");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(initial?.amenities ?? []);
  const [category, setCategory] = useState(initial?.category ?? "residential");
  const [propertyType, setPropertyType] = useState(initial?.property_type ?? "Apartment");
  const isLand = category === "agricultural" || ["Residential Plot", "Agricultural Land"].includes(propertyType);
  const showResidentialDetails = category === "residential" && !isLand;
  const [files, setFiles] = useState<File[]>([]);
  const [mapLocation, setMapLocation] = useState<{ lat: number; lng: number } | null>(() =>
    initial?.latitude != null && initial?.longitude != null
      ? { lat: Number(initial.latitude), lng: Number(initial.longitude) }
      : null
  );
  const updateMapLocation = useCallback((point: { lat: number; lng: number }) => setMapLocation(point), []);
  const initialMapSearch = [initial?.locality, initial?.city, initial?.district, initial?.state, initial?.postal_code].filter(Boolean).join(", ");
  const isEdit = Boolean(initial?.id);

  async function submit(formData: FormData) {
    setBusy(true); setError("");
    const invalidImage = files.find(file => file.size > MAX_IMAGE_BYTES || file.type !== "image/webp");
    if (invalidImage) {
      setError(`${invalidImage.name}: image compression failed. Please select the photo again.`);
      setBusy(false);
      return;
    }
    if (files.length > 4) {
      setError("You can upload a maximum of 4 photos per property.");
      setBusy(false);
      return;
    }
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) { setError("Your session has expired. Please log in again."); setBusy(false); return; }

    const payload = {
      owner_id: user.id,
      poster_type: String(formData.get("poster_type") ?? ""),
      title: String(formData.get("title") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      category: String(formData.get("category")),
      property_type: String(formData.get("property_type") ?? "").trim(),
      listing_type: String(formData.get("listing_type")),
      price: Number(formData.get("price")),
      area_value: Number(formData.get("area_value")),
      area_unit: String(formData.get("area_unit")),
      state: String(formData.get("state") ?? "").trim(),
      district: String(formData.get("district") ?? "").trim() || null,
      city: String(formData.get("city") ?? "").trim(),
      locality: String(formData.get("locality") ?? "").trim() || null,
      postal_code: String(formData.get("postal_code") ?? "").trim() || null,
      bedrooms: showResidentialDetails && formData.get("bedrooms") ? Number(formData.get("bedrooms")) : null,
      bathrooms: showResidentialDetails && formData.get("bathrooms") ? Number(formData.get("bathrooms")) : null,
      balconies: showResidentialDetails && formData.get("balconies") ? Number(formData.get("balconies")) : null,
      furnishing_status: showResidentialDetails ? String(formData.get("furnishing_status") ?? "").trim() || null : null,
      facing: String(formData.get("facing") ?? "").trim() || null,
      latitude: mapLocation?.lat ?? null,
      longitude: mapLocation?.lng ?? null,
      amenities: selectedAmenities,
      status: "pending" as const,
    };
    if (payload.title.length < 8 || !["owner", "agent", "others"].includes(payload.poster_type) || !payload.city || !payload.state || payload.price < 0 || payload.area_value <= 0) {
      setError("Please enter a title, choose who is posting, and provide a valid location, price and area."); setBusy(false); return;
    }

    const { owner_id: _ownerId, ...editablePayload } = payload;
    const result = isEdit
      ? await supabase.from("properties").update(editablePayload).eq("id", initial!.id).select("id").single()
      : await supabase.from("properties").insert(payload).select("id").single();
    if (result.error || !result.data) { setError(result.error?.message ?? "Unable to save property."); setBusy(false); return; }
    const propertyId = result.data.id;

    const { count: existingImageCount, error: countError } = await supabase
      .from("property_images")
      .select("id", { count: "exact", head: true })
      .eq("property_id", propertyId);
    if (countError) { setError(`Property saved, but existing photos could not be checked: ${countError.message}`); setBusy(false); return; }
    if ((existingImageCount ?? 0) + files.length > 4) {
      setError(`This property already has ${existingImageCount ?? 0} photo(s). You can have up to 4 photos in total.`);
      setBusy(false);
      return;
    }

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const path = `${user.id}/${propertyId}/${crypto.randomUUID()}.webp`;
      const { error: uploadError } = await supabase.storage.from("property-images").upload(path, file, { upsert: false, contentType: file.type });
      if (uploadError) { setError(`Property saved, but image upload failed: ${uploadError.message}. You can edit the listing and retry.`); setBusy(false); return; }
      const { error: imageError } = await supabase.from("property_images").insert({ property_id: propertyId, storage_path: path, alt_text: payload.title, sort_order: (existingImageCount ?? 0) + i, is_cover: (existingImageCount ?? 0) === 0 && i === 0 });
      if (imageError) { setError(`Property saved, but image record failed: ${imageError.message}`); setBusy(false); return; }
    }
    router.push("/my-properties?submitted=1"); router.refresh();
  }

  return <form action={submit} className="space-y-7">
    <section className="card space-y-4 p-5 md:p-7"><div><h2 className="text-lg font-bold text-[#10243a]">Basic information</h2><p className="mt-1 text-sm text-slate-500">Describe the property clearly.</p></div>
      <label className="block text-sm font-semibold">Posted by *<select className="field mt-2" name="poster_type" required defaultValue={initial?.poster_type ?? "owner"}><option value="owner">Owner</option><option value="agent">Agent</option><option value="others">Others</option></select></label>
      <label className="block text-sm font-semibold">Property title *<input className="field mt-2" name="title" required minLength={8} maxLength={160} defaultValue={initial?.title} placeholder="Example: East-facing 2 BHK apartment near main road"/></label>
      <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Category *<select className="field mt-2" name="category" value={category} onChange={e => { const next = e.target.value; setCategory(next); if (next === "agricultural") setPropertyType("Agricultural Land"); else if (next === "residential" && propertyType === "Agricultural Land") setPropertyType("Apartment"); }}><option value="residential">Residential</option><option value="commercial">Commercial</option><option value="agricultural">Agricultural land</option></select></label><label className="text-sm font-semibold">Property type *<select className="field mt-2" name="property_type" value={propertyType} onChange={e => setPropertyType(e.target.value)}><option>Apartment</option><option>Independent House</option><option>Villa</option><option>Residential Plot</option><option>Commercial Shop</option><option>Office Space</option><option>Warehouse</option><option>Agricultural Land</option><option>Farm House</option></select></label><label className="text-sm font-semibold">Listing type *<select className="field mt-2" name="listing_type" defaultValue={initial?.listing_type ?? "sale"}><option value="sale">For sale</option><option value="rent">For rent</option></select></label><label className="text-sm font-semibold">Price (₹) *<input className="field mt-2" name="price" type="number" min="0" step="1" required defaultValue={initial?.price}/></label></div>
      <label className="block text-sm font-semibold">Description<textarea className="field mt-2 min-h-28" name="description" defaultValue={initial?.description ?? ""} placeholder="Mention the property's condition, nearby facilities and special features."/></label>
    </section>
    <section className="card space-y-4 p-5 md:p-7"><h2 className="text-lg font-bold text-[#10243a]">Area and location</h2><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Area *<input className="field mt-2" name="area_value" type="number" min="0.01" step="0.01" required defaultValue={initial?.area_value}/></label><label className="text-sm font-semibold">Area unit<select className="field mt-2" name="area_unit" defaultValue={initial?.area_unit ?? "sqft"}><option value="sqft">Square feet</option><option value="sqyd">Square yards</option><option value="acre">Acres</option><option value="cent">Cents</option></select></label><label className="text-sm font-semibold">State *<select className="field mt-2" name="state" defaultValue={initial?.state ?? "Telangana"}><option>Telangana</option><option>Andhra Pradesh</option><option>Karnataka</option><option>Tamil Nadu</option><option>Maharashtra</option><option>Other</option></select></label><label className="text-sm font-semibold">District<input className="field mt-2" name="district" defaultValue={initial?.district ?? ""}/></label><label className="text-sm font-semibold">City / Town *<input className="field mt-2" name="city" required defaultValue={initial?.city} placeholder="Hyderabad, Bhimavaram, Eluru"/></label><label className="text-sm font-semibold">Locality<input className="field mt-2" name="locality" defaultValue={initial?.locality ?? ""} placeholder="Area / colony / village"/></label><label className="text-sm font-semibold">PIN code<input className="field mt-2" name="postal_code" inputMode="numeric" pattern="[0-9]{6}" defaultValue={initial?.postal_code ?? ""}/></label><div className="sm:col-span-2"><MapLocationPicker value={mapLocation} onChange={updateMapLocation} initialSearch={initialMapSearch}/></div><label className="text-sm font-semibold">Facing / Direction<input className="field mt-2" name="facing" defaultValue={initial?.facing ?? ""} placeholder="East / West / North / South"/></label></div></section>
    <section className="card space-y-4 p-5 md:p-7"><h2 className="text-lg font-bold text-[#10243a]">Property details</h2>{showResidentialDetails ? <><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Bedrooms<input className="field mt-2" name="bedrooms" type="number" min="0" defaultValue={initial?.bedrooms ?? ""}/></label><label className="text-sm font-semibold">Bathrooms<input className="field mt-2" name="bathrooms" type="number" min="0" defaultValue={initial?.bathrooms ?? ""}/></label><label className="text-sm font-semibold">Balconies<input className="field mt-2" name="balconies" type="number" min="0" defaultValue={initial?.balconies ?? ""}/></label><label className="text-sm font-semibold">Furnishing status<select className="field mt-2" name="furnishing_status" defaultValue={initial?.furnishing_status ?? "Unfurnished"}><option value="Fully Furnished">Fully Furnished</option><option value="Semi-Furnished">Semi-Furnished</option><option value="Unfurnished">Unfurnished</option></select></label></div></> : <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{isLand ? "Plot / Land selected: residential fields such as bedrooms, bathrooms, balconies and furnishing are not required." : "Residential room and furnishing details are not applicable to this property category."}</p>}<div><p className="mb-3 text-sm font-semibold">Amenities</p><div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{amenitiesList.map(a=><label key={a} className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={selectedAmenities.includes(a)} onChange={e=>setSelectedAmenities(old=>e.target.checked?[...old,a]:old.filter(x=>x!==a))}/>{a}</label>)}</div></div></section>
    <section className="card space-y-3 p-5 md:p-7"><h2 className="text-lg font-bold text-[#10243a]">Property photos</h2><p className="text-sm text-slate-500">Choose JPG, PNG or WebP photos. Dhathriva automatically resizes and compresses them to WebP (target approximately 250 KB each; maximum 2 MB). Maximum 4 photos per property.</p><input className="field" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={compressing || busy} onChange={async e=>{
      const selected = Array.from(e.target.files ?? []);
      e.target.value = "";
      if (!selected.length) return;
      if (selected.length > 4) { setError("Select no more than 4 photos at a time."); return; }
      setCompressing(true); setError("");
      try {
        const compressed = await Promise.all(selected.map(compressPropertyImage));
        setFiles(compressed);
        setError("");
      } catch (err) {
        setFiles([]);
        setError(err instanceof Error ? err.message : "Unable to compress the selected photos.");
      } finally { setCompressing(false); }
    }}/><p className="text-xs text-slate-500">{compressing ? "Compressing photos…" : `${files.length} compressed image(s) ready. ${Math.round(files.reduce((total, file) => total + file.size, 0) / 1024)} KB total. 4 photos maximum.`}</p></section>
    {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <div className="flex flex-wrap items-center justify-between gap-3"><p className="max-w-xl text-xs leading-5 text-slate-500">Your listing will be submitted for admin review. It will become publicly visible after approval.</p><button disabled={busy || compressing} className="btn btn-primary min-w-44">{compressing ? "Compressing photos..." : busy ? "Saving..." : isEdit ? "Save changes" : "Submit property"}</button></div>
  </form>;
}
