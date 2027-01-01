"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { savePropertyCoordinates } from "@/app/admin/properties/actions";

type PropertyLocation = {
  id: string; title: string; locality: string | null; city: string; district?: string | null;
  state: string; postal_code?: string | null; latitude?: number | null; longitude?: number | null;
  status: string; property_type: string;
};
type Point = { lat: number; lng: number };
type MapApi = {
  setView(center: [number, number], zoom: number): MapApi;
  on(event: string, callback: (event: { latlng: Point }) => void): MapApi;
  remove(): void;
};
type LayerApi = { addTo(map: MapApi): LayerApi; remove?(): void };
type LeafletApi = {
  map(element: HTMLElement, options?: Record<string, unknown>): MapApi;
  tileLayer(url: string, options: Record<string, unknown>): LayerApi;
  circleMarker(point: [number, number], options: Record<string, unknown>): LayerApi;
};
declare global { interface Window { L?: LeafletApi } }

let leafletPromise: Promise<void> | null = null;
function loadLeaflet(): Promise<void> {
  if (window.L) return Promise.resolve();
  if (!leafletPromise) leafletPromise = new Promise((resolve, reject) => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(css);
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Map library could not be loaded. Check your internet connection or content blocker."));
    document.body.appendChild(script);
  });
  return leafletPromise;
}

export function AdminPropertyLocationManager({ properties }: { properties: PropertyLocation[] }) {
  const [selectedId, setSelectedId] = useState(properties[0]?.id ?? "");
  const [point, setPoint] = useState<Point | null>(() => {
    const p = properties[0];
    return p?.latitude != null && p?.longitude != null ? { lat: Number(p.latitude), lng: Number(p.longitude) } : null;
  });
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, startTransition] = useTransition();
  const mapNode = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapApi | null>(null);
  const markerRef = useRef<LayerApi | null>(null);
  const pointRef = useRef<Point | null>(point);
  pointRef.current = point;
  const selected = properties.find((p) => p.id === selectedId) ?? null;
  const missingCount = useMemo(() => properties.filter((p) => p.latitude == null || p.longitude == null).length, [properties]);

  useEffect(() => {
    let cancelled = false;
    loadLeaflet().then(() => {
      if (cancelled || !mapNode.current || !window.L) return;
      const currentPoint = pointRef.current;
      const start: [number, number] = currentPoint ? [currentPoint.lat, currentPoint.lng] : [20.5937, 78.9629];
      const map = window.L.map(mapNode.current, { scrollWheelZoom: true }).setView(start, currentPoint ? 15 : 5);
      window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      map.on("click", (event) => {
        setPoint({ lat: Number(event.latlng.lat.toFixed(7)), lng: Number(event.latlng.lng.toFixed(7)) });
        setNotice("");
      });
      mapRef.current = map;
      if (currentPoint) markerRef.current = window.L.circleMarker([currentPoint.lat, currentPoint.lng], { radius: 9, color: "#047857", fillColor: "#10b981", fillOpacity: 0.9, weight: 3 }).addTo(map);
    }).catch((e: Error) => setError(e.message));
    return () => { cancelled = true; mapRef.current?.remove(); mapRef.current = null; markerRef.current = null; };
    // Map is initialized once; the following effect syncs marker changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !window.L) return;
    markerRef.current?.remove?.();
    markerRef.current = null;
    if (point) {
      markerRef.current = window.L.circleMarker([point.lat, point.lng], { radius: 9, color: "#047857", fillColor: "#10b981", fillOpacity: 0.9, weight: 3 }).addTo(map);
      map.setView([point.lat, point.lng], 16);
    }
  }, [point]);

  function selectProperty(id: string) {
    const property = properties.find((p) => p.id === id);
    setSelectedId(id);
    setPoint(property?.latitude != null && property?.longitude != null ? { lat: Number(property.latitude), lng: Number(property.longitude) } : null);
    setSearch([property?.locality, property?.city, property?.district, property?.state].filter(Boolean).join(", "));
    setError(""); setNotice("");
  }

  async function findAddress() {
    if (!search.trim()) return;
    setError(""); setNotice("");
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(search.trim())}`, { headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("Address search is temporarily unavailable. You can still click the map to place the pin.");
      const results = await response.json() as Array<{ lat: string; lon: string; display_name: string }>;
      if (!results.length) throw new Error("No matching address found. Try adding the locality, city and state.");
      const next = { lat: Number(results[0].lat), lng: Number(results[0].lon) };
      setPoint(next);
      mapRef.current?.setView([next.lat, next.lng], 16);
      setNotice(`Map centered on ${results[0].display_name}. Click the exact property location before saving.`);
    } catch (e) { setError(e instanceof Error ? e.message : "Address search failed."); }
  }

  function saveLocation() {
    if (!selected || !point) return;
    setError(""); setNotice("");
    startTransition(async () => {
      const result = await savePropertyCoordinates(selected.id, point.lat, point.lng);
      if (!result.ok) setError(result.message);
      else setNotice("Coordinates saved. This listing's map location has been updated.");
    });
  }

  return <section className="mt-8 grid gap-6 lg:grid-cols-[minmax(260px,0.85fr)_minmax(0,1.5fr)]">
    <aside className="card overflow-hidden">
      <div className="border-b border-slate-100 p-4"><h2 className="font-bold text-[#10243a]">Property listings</h2><p className="mt-1 text-xs text-slate-500">{properties.length} loaded · {missingCount} missing coordinates</p></div>
      <div className="max-h-[650px] overflow-y-auto">
        {properties.map((p) => {
          const missing = p.latitude == null || p.longitude == null;
          return <button type="button" key={p.id} onClick={() => selectProperty(p.id)} className={`block w-full border-b border-slate-100 p-4 text-left hover:bg-slate-50 ${selectedId === p.id ? "bg-emerald-50 ring-1 ring-inset ring-emerald-200" : ""}`}>
            <span className="block text-sm font-bold text-[#10243a]">{p.title}</span>
            <span className="mt-1 block text-xs text-slate-500">{[p.locality, p.city, p.state].filter(Boolean).join(", ")}</span>
            <span className={`mt-2 inline-block rounded-full px-2 py-1 text-[11px] font-bold ${missing ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800"}`}>{missing ? "Coordinates missing" : "Coordinates saved"}</span>
          </button>;
        })}
        {!properties.length && <p className="p-5 text-sm text-slate-500">No listings found.</p>}
      </div>
    </aside>
    <div className="space-y-4">
      <div className="card p-4">
        <h2 className="font-bold text-[#10243a]">{selected?.title ?? "Select a property"}</h2>
        {selected && <p className="mt-1 text-sm text-slate-500">{[selected.locality, selected.city, selected.district, selected.state, selected.postal_code].filter(Boolean).join(", ")}</p>}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input className="field flex-1" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search address or locality" aria-label="Search address or locality" />
          <button type="button" className="btn btn-outline" onClick={findAddress}>Find on map</button>
        </div>
        <p className="mt-2 text-xs text-slate-500">Search an address to center the map, then click the exact plot location to place the pin.</p>
      </div>
      <div className="card overflow-hidden p-2">
        <div ref={mapNode} className="h-[430px] w-full rounded-xl bg-slate-100" aria-label="Interactive property location map" />
        <p className="px-2 pt-3 text-xs text-slate-500">Click the map to choose coordinates. Zoom in for a more precise location.</p>
      </div>
      <div className="card p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold text-slate-600">Latitude<input className="field mt-1" readOnly value={point?.lat ?? ""} placeholder="Click the map to select" /></label>
          <label className="text-xs font-semibold text-slate-600">Longitude<input className="field mt-1" readOnly value={point?.lng ?? ""} placeholder="Click the map to select" /></label>
        </div>
        {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-slate-500">Confirm the pin is at the actual property location before saving.</p><button type="button" onClick={saveLocation} disabled={!selected || !point || pending} className="btn btn-primary">{pending ? "Saving coordinates…" : "Save property location"}</button></div>
      </div>
    </div>
  </section>;
}
