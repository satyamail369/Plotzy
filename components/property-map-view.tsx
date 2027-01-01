import type { Property } from "@/lib/types";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { SavePropertyButton } from "@/components/save-property-button";

export function PropertyMapView({ properties }: { properties: Property[] }) {
  const located = properties.filter((p) => Number.isFinite(Number(p.latitude)) && Number.isFinite(Number(p.longitude)) && p.latitude !== null && p.longitude !== null);
  const center = located[0];
  const mapUrl = center
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${Number(center.longitude)-0.025}%2C${Number(center.latitude)-0.018}%2C${Number(center.longitude)+0.025}%2C${Number(center.latitude)+0.018}&layer=mapnik&marker=${center.latitude}%2C${center.longitude}`
    : null;
  return (
    <section className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {mapUrl ? (
          <iframe title="Property search map" src={mapUrl} className="h-[390px] w-full" loading="lazy" />
        ) : (
          <div className="flex min-h-48 items-center justify-center p-8 text-center text-sm text-slate-600">
            Map coordinates have not been added to these listings yet. You can still open each property location in the map below.
          </div>
        )}
        <p className="border-t border-slate-100 px-4 py-2 text-xs text-slate-500">Map preview is centered on the first listing with coordinates. Select a property below to open its exact map location.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {properties.map((p) => {
          const query = p.latitude != null && p.longitude != null ? `${p.latitude},${p.longitude}` : [p.locality,p.city,p.state].filter(Boolean).join(", ");
          return <article key={p.id} className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="font-bold text-[#10243a]"><Link href={`/properties/${p.id}`} className="hover:text-emerald-700">{p.title}</Link></h3>
            <p className="mt-1 text-sm text-slate-500">{p.locality ? `${p.locality}, ` : ""}{p.city}, {p.state}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <a className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`} target="_blank" rel="noreferrer"><MapPin size={15}/> Open exact location</a>
              <SavePropertyButton propertyId={p.id} />
            </div>
          </article>;
        })}
      </div>
    </section>
  );
}
