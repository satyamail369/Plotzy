
import Link from "next/link";
import {
  MapPin,
  BedDouble,
  Bath,
  Ruler,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import type { Property } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";

const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(n));

export async function PropertyCard({
  property,
}: {
  property: Property;
}) {
  const supabase = await createClient();

  const { data: images } = await supabase
    .from("property_images")
    .select("storage_path")
    .eq("property_id", property.id)
    .order("sort_order")
    .limit(1);

  const imageUrl = images?.[0]?.storage_path
    ? supabase.storage
        .from("property-images")
        .getPublicUrl(images[0].storage_path).data.publicUrl
    : null;

  const location = [
    property.locality,
    property.city,
    property.state,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <article className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-emerald-300 hover:shadow-md">
      <div className="grid grid-cols-1 md:grid-cols-[280px_minmax(0,1fr)]">

        {/* Property image */}
        <Link
          href={`/properties/${property.id}`}
          className="relative block h-[220px] w-full overflow-hidden bg-slate-100 md:h-[245px]"
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={property.title}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              No property photo available
            </div>
          )}

          <span className="absolute left-3 top-3 rounded bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white">
            {property.listing_type === "sale" ? "FOR SALE" : "FOR RENT"}
          </span>
        </Link>

        {/* Property information */}
        <div className="flex min-w-0 flex-col p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {property.category} · {property.property_type}
              </p>

              <h2 className="mt-2 text-lg font-bold leading-snug text-[#10243a]">
                <Link
                  href={`/properties/${property.id}`}
                  className="hover:text-emerald-700"
                >
                  {property.title}
                </Link>
              </h2>

              <p className="mt-2 flex items-start gap-1.5 text-sm text-slate-500">
                <MapPin size={16} className="mt-0.5 shrink-0" />
                {location}
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-xl font-extrabold text-[#10243a]">
                {money(Number(property.price))}
              </p>

              {property.listing_type === "rent" && (
                <span className="text-xs text-slate-500">
                  Per month
                </span>
              )}
            </div>
          </div>

          {/* Property specifications */}
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 border-y border-slate-100 py-4 text-sm text-slate-700">
            {property.bedrooms !== null && (
              <span className="flex items-center gap-2">
                <BedDouble size={17} className="text-emerald-700" />
                {property.bedrooms} Bedrooms
              </span>
            )}

            {property.bathrooms !== null && (
              <span className="flex items-center gap-2">
                <Bath size={17} className="text-emerald-700" />
                {property.bathrooms} Bathrooms
              </span>
            )}

            <span className="flex items-center gap-2">
              <Ruler size={17} className="text-emerald-700" />
              {property.area_value} {property.area_unit}
            </span>
          </div>

          {/* Additional information */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-3 text-xs text-slate-500">
              {property.facing && (
                <span>Facing: {property.facing}</span>
              )}

              <span className="flex items-center gap-1">
                <CheckCircle2 size={14} className="text-emerald-600" />
                Active listing
              </span>
            </div>

            <Link
              href={`/properties/${property.id}`}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              View Details
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
