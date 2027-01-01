"use client";

import { useEffect, useRef, useState } from "react";

type Point = { lat: number; lng: number };
type MapApi = {
  setView(center: [number, number], zoom: number): MapApi;
  on(event: string, callback: (event: { latlng: Point }) => void): MapApi;
  remove(): void;
};
type MarkerApi = {
  addTo(map: MapApi): MarkerApi;
  setLatLng(point: [number, number]): MarkerApi;
  on(event: string, callback: (event: { target: { getLatLng(): Point } }) => void): MarkerApi;
  getLatLng(): Point;
};
type LayerApi = { addTo(map: MapApi): LayerApi };
type LeafletApi = {
  map(element: HTMLElement, options?: Record<string, unknown>): MapApi;
  tileLayer(url: string, options: Record<string, unknown>): LayerApi;
  marker(point: [number, number], options?: Record<string, unknown>): MarkerApi;
};
declare global { interface Window { L?: LeafletApi } }

let leafletPromise: Promise<void> | null = null;
function loadLeaflet(): Promise<void> {
  if (window.L) return Promise.resolve();
  if (!leafletPromise) leafletPromise = new Promise((resolve, reject) => {
    if (!document.querySelector('link[data-plotzy-leaflet]')) {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      css.dataset.plotzyLeaflet = "true";
      document.head.appendChild(css);
    }
    const existing = document.querySelector<HTMLScriptElement>('script[data-plotzy-leaflet]');
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Map library could not be loaded.")), { once: true });
      if (window.L) resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.dataset.plotzyLeaflet = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Map library could not be loaded. Check your internet connection or content blocker."));
    document.body.appendChild(script);
  });
  return leafletPromise;
}

export function MapLocationPicker({
  value, onChange, initialSearch = "",
}: {
  value: Point | null;
  onChange: (point: Point) => void;
  initialSearch?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(initialSearch);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const mapNode = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const mapRef = useRef<MapApi | null>(null);
  const markerRef = useRef<MarkerApi | null>(null);
  const valueRef = useRef(value);
  valueRef.current = value;

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    loadLeaflet().then(() => {
      if (cancelled || !mapNode.current || !window.L) return;
      const selected = valueRef.current;
      const center: [number, number] = selected ? [selected.lat, selected.lng] : [20.5937, 78.9629];
      const map = window.L.map(mapNode.current, { scrollWheelZoom: true }).setView(center, selected ? 16 : 5);
      window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      const placeMarker = (point: Point) => {
        onChange({ lat: Number(point.lat.toFixed(7)), lng: Number(point.lng.toFixed(7)) });
      };
      map.on("click", event => placeMarker(event.latlng));
      if (selected) {
        markerRef.current = window.L.marker([selected.lat, selected.lng], { draggable: true }).addTo(map);
        markerRef.current.on("dragend", event => placeMarker(event.target.getLatLng()));
      }
      mapRef.current = map;
    }).catch((e: Error) => setError(e.message));
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [open, onChange]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !window.L || !value) return;
    if (!markerRef.current) {
      markerRef.current = window.L.marker([value.lat, value.lng], { draggable: true }).addTo(map);
      markerRef.current.on("dragend", event => onChange({
        lat: Number(event.target.getLatLng().lat.toFixed(7)),
        lng: Number(event.target.getLatLng().lng.toFixed(7)),
      }));
    } else {
      markerRef.current.setLatLng([value.lat, value.lng]);
    }
  }, [value, onChange]);

  function toggleMap() {
    if (!open) {
      const form = triggerRef.current?.closest("form");
      if (form) {
        const data = new FormData(form);
        const enteredAddress = ["locality", "city", "district", "state", "postal_code"]
          .map(key => String(data.get(key) ?? "").trim())
          .filter(Boolean)
          .join(", ");
        if (enteredAddress) setSearch(enteredAddress);
      }
    }
    setOpen(v => !v);
    setError("");
  }

  async function findAddress() {
    if (!search.trim()) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(search.trim())}`, {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Address search is temporarily unavailable. You can still move the pin on the map.");
      const results = await response.json() as Array<{ lat: string; lon: string; display_name: string }>;
      if (!results.length) throw new Error("No matching locality found. Try adding the city and state.");
      const point = { lat: Number(results[0].lat), lng: Number(results[0].lon) };
      onChange(point);
      mapRef.current?.setView([point.lat, point.lng], 17);
      setNotice(`Found ${results[0].display_name}. Drag the pin or click the map to fine-tune the exact property location.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Address search failed.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="space-y-3">
    <div className="flex flex-wrap items-center gap-3">
      <button ref={triggerRef} type="button" className="btn btn-outline" onClick={toggleMap}>
        {open ? "Close map" : "Select Map Location"}
      </button>
      {value && <span className="text-xs font-medium text-emerald-700">Map location selected</span>}
      {!value && <span className="text-xs text-slate-500">Choose the exact property location on the map.</span>}
    </div>
    {open && <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input className="field flex-1 bg-white" value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); void findAddress(); } }} placeholder="Search locality, area or address" aria-label="Search locality or address" />
        <button type="button" className="btn btn-outline" onClick={findAddress} disabled={busy}>{busy ? "Searching…" : "Search map"}</button>
      </div>
      <p className="mt-2 text-xs text-slate-500">Search to move near the property, then drag the pin or click the map to select its exact position.</p>
      <div ref={mapNode} className="mt-3 h-[360px] w-full rounded-lg bg-slate-200" aria-label="Interactive map for selecting the property location" />
      {value && <div className="mt-3 grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
        <p><strong>Latitude:</strong> {value.lat.toFixed(7)}</p>
        <p><strong>Longitude:</strong> {value.lng.toFixed(7)}</p>
      </div>}
      {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500">Confirm the pin is positioned on the property, not just the surrounding locality.</p>
        <button type="button" className="btn btn-primary" disabled={!value} onClick={() => setOpen(false)}>Confirm location</button>
      </div>
    </div>}
  </div>;
}
