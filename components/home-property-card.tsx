
import Link from "next/link";
import {
  MapPin,
  Ruler,
  ArrowUpRight,
} from "lucide-react";
import type { Property } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";

const formatPrice = (value: number) => {
  const price = Number(value);

  if (price >= 10000000) {
    return `₹${(price / 10000000).toFixed(2)} Cr`;
  }

  if (price >= 100000) {
    return `₹${(price / 100000).toFixed(2)} L`;
  }

  return `₹${price.toLocaleString("en-IN")}`;
};

export async function HomePropertyCard({
  property,
}: {
  property: Property;
}) {
const supabase = await createClient();

const {
  data: images,
  error: imageError,
} = await supabase
  .from("property_images")
  .select("storage_path")
  .eq("property_id", property.id)
  .order("is_cover", { ascending: false })
  .order("sort_order", { ascending: true })
  .limit(1);

console.log("HOME CARD PROPERTY:", property.id);
console.log("HOME CARD IMAGES:", images);
console.log("HOME CARD IMAGE ERROR:", imageError);

const imageUrl = images?.[0]?.storage_path
  ? supabase.storage
      .from("property-images")
      .getPublicUrl(images[0].storage_path).data.publicUrl
  : null;

console.log("HOME CARD IMAGE URL:", imageUrl);
  const location = [
    property.locality,
    property.city,
    property.district,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-xl">

      <Link
        href={`/properties/${property.id}`}
        className="relative block h-[220px] shrink-0 overflow-hidden bg-slate-100"
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={property.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            Property image unavailable
          </div>
        )}

        <span className="absolute left-3 top-3 rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white">
          {property.listing_type === "sale" ? "FOR SALE" : "FOR RENT"}
        </span>

        <span className="absolute bottom-3 right-3 rounded-md bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700">
          {property.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">

        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
          {property.property_type}
        </p>

        <Link href={`/properties/${property.id}`}>
          <h3 className="mt-2 line-clamp-2 min-h-[48px] text-base font-bold leading-6 text-[#10243a] hover:text-emerald-700">
            {property.title}
          </h3>
        </Link>

        <p className="mt-2 flex min-h-[20px] items-center gap-1.5 text-sm text-slate-500">
          <MapPin size={15} className="shrink-0 text-emerald-700" />
          <span className="truncate">
            {location || "Location not specified"}
          </span>
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
          <div>
            <p className="text-xs text-slate-500">Expected price</p>
            <p className="mt-1 text-xl font-extrabold text-[#10243a]">
              {formatPrice(Number(property.price))}
            </p>
          </div>

          <div className="text-right">
            <p className="flex items-center justify-end gap-1 text-xs text-slate-500">
              <Ruler size={14} />
              Area
            </p>
            <p className="mt-1 text-sm font-bold text-slate-700">
              {property.area_value} {property.area_unit}
            </p>
          </div>
        </div>

        <Link
          href={`/properties/${property.id}`}
          className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
        >
          View Property
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </article>
  );
}
