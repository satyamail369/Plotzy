import Link from "next/link";
import { SearchX, ChevronLeft, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Property } from "@/lib/types";
import { PropertyCard } from "@/components/property-card";

const PAGE_SIZE = 24;
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Properties({ searchParams }: Props) {
  const params = await searchParams;
  const get = (key: string) =>
    typeof params[key] === "string" ? String(params[key]).trim() : "";
  const requestedPage = Math.max(1, Number.parseInt(get("page") || "1", 10) || 1);
  const supabase = await createClient();

  // Build the same filtered query for the requested page and, if necessary,
  // the last available page when someone opens an outdated page URL.
  const buildQuery = () => {
    let query = supabase
      .from("properties")
      .select("*", { count: "exact" })
      .eq("status", "active");

    if (get("city")) query = query.ilike("city", `%${get("city")}%`);
    if (get("locality")) query = query.ilike("locality", `%${get("locality")}%`);
    if (get("listing_type")) query = query.eq("listing_type", get("listing_type"));
    if (get("category")) query = query.eq("category", get("category"));
    if (get("property_type")) query = query.ilike("property_type", `%${get("property_type")}%`);

    const numericFilters = [
      ["min_price", "gte", "price"],
      ["max_price", "lte", "price"],
      ["min_area", "gte", "area_value"],
      ["max_area", "lte", "area_value"],
      ["bedrooms", "gte", "bedrooms"],
    ] as const;

    for (const [param, operation, column] of numericFilters) {
      const value = get(param);
      if (value && Number.isFinite(Number(value))) {
        const number = Number(value);
        if (number >= 0) {
          query = operation === "gte" ? query.gte(column, number) : query.lte(column, number);
        }
      }
    }
    return query;
  };

  const firstStart = (requestedPage - 1) * PAGE_SIZE;
  let { data, error, count } = await buildQuery()
    .order("created_at", { ascending: false })
    .range(firstStart, firstStart + PAGE_SIZE - 1);

  const totalCount = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);

  // If a listing was deleted and the requested page is now beyond the end,
  // show the last valid page instead of an empty result set.
  if (!error && requestedPage !== currentPage) {
    const start = (currentPage - 1) * PAGE_SIZE;
    const result = await buildQuery()
      .order("created_at", { ascending: false })
      .range(start, start + PAGE_SIZE - 1);
    data = result.data;
    error = result.error;
    count = result.count;
  }

  const rows = (data ?? []) as Property[];
  const makePageUrl = (page: number) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (key !== "page" && typeof value === "string" && value.trim()) {
        search.set(key, value.trim());
      }
    }
    if (page > 1) search.set("page", String(page));
    const queryString = search.toString();
    return queryString ? `/properties?${queryString}` : "/properties";
  };

  return (
    <main className="container py-12">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-wider text-emerald-700">Property marketplace</p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#10243a]">Find your next property</h1>
        <p className="mt-2 text-sm text-slate-500">
          {totalCount.toLocaleString("en-IN")} matching active listings
          {totalCount > 0 ? ` · Showing ${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, totalCount)}` : ""}
        </p>
      </div>

      <form className="card mb-8 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4" action="/properties" method="get">
        <input className="field" name="city" placeholder="City" defaultValue={get("city")} />
        <input className="field" name="locality" placeholder="Locality" defaultValue={get("locality")} />
        <select className="field" name="listing_type" defaultValue={get("listing_type")}>
          <option value="">Buy or rent</option><option value="sale">Buy</option><option value="rent">Rent</option>
        </select>
        <select className="field" name="category" defaultValue={get("category")}>
          <option value="">All categories</option><option value="residential">Residential</option><option value="commercial">Commercial</option><option value="agricultural">Agricultural</option>
        </select>
        <input className="field" name="property_type" placeholder="Property type" defaultValue={get("property_type")} />
        <input className="field" name="min_price" type="number" min="0" placeholder="Minimum price (₹)" defaultValue={get("min_price")} />
        <input className="field" name="max_price" type="number" min="0" placeholder="Maximum price (₹)" defaultValue={get("max_price")} />
        <input className="field" name="min_area" type="number" min="0" placeholder="Minimum area" defaultValue={get("min_area")} />
        <input className="field" name="max_area" type="number" min="0" placeholder="Maximum area" defaultValue={get("max_area")} />
        <select className="field" name="bedrooms" defaultValue={get("bedrooms")}>
          <option value="">Any bedrooms</option><option value="1">1+ bedrooms</option><option value="2">2+ bedrooms</option><option value="3">3+ bedrooms</option><option value="4">4+ bedrooms</option>
        </select>
        <button className="btn btn-primary">Search properties</button>
        <Link href="/properties" className="btn btn-outline text-center">Clear filters</Link>
      </form>

      {error ? (
        <div className="card p-8 text-center"><h2 className="font-bold">Unable to load listings</h2><p className="mt-2 text-sm text-slate-500">{error.message}</p></div>
      ) : rows.length ? (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{rows.map((property) => <PropertyCard key={property.id} property={property} />)}</div>
          {totalPages > 1 && (
            <nav aria-label="Property listing pages" className="mt-10 flex flex-wrap items-center justify-center gap-2">
              {currentPage > 1 ? (
                <Link href={makePageUrl(currentPage - 1)} rel="prev" className="btn btn-outline"><ChevronLeft size={17} className="mr-1" />Previous</Link>
              ) : (
                <span className="btn btn-outline cursor-not-allowed opacity-40"><ChevronLeft size={17} className="mr-1" />Previous</span>
              )}
              <div className="flex flex-wrap items-center justify-center gap-1">
                {Array.from({ length: totalPages }, (_, index) => index + 1)
                  .filter((page) => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 2)
                  .map((page, index, visiblePages) => (
                    <span key={page} className="contents">
                      {index > 0 && page - visiblePages[index - 1] > 1 && <span className="px-1 text-slate-400">…</span>}
                      <Link href={makePageUrl(page)} aria-current={page === currentPage ? "page" : undefined}
                        className={`flex h-10 min-w-10 items-center justify-center rounded-lg px-3 text-sm font-bold ${page === currentPage ? "bg-[#079669] text-white" : "border border-slate-200 bg-white text-slate-700 hover:bg-emerald-50"}`}>
                        {page}
                      </Link>
                    </span>
                  ))}
              </div>
              {currentPage < totalPages ? (
                <Link href={makePageUrl(currentPage + 1)} rel="next" className="btn btn-outline">Next<ChevronRight size={17} className="ml-1" /></Link>
              ) : (
                <span className="btn btn-outline cursor-not-allowed opacity-40">Next<ChevronRight size={17} className="ml-1" /></span>
              )}
            </nav>
          )}
          <p className="mt-3 text-center text-xs text-slate-500">Page {currentPage} of {totalPages} · {PAGE_SIZE} properties per page</p>
        </>
      ) : (
        <div className="card p-12 text-center"><SearchX className="mx-auto text-slate-400" size={34} /><h2 className="mt-4 text-xl font-bold text-[#10243a]">No matching properties yet</h2><p className="mt-2 text-sm text-slate-500">Try changing your filters or check again later.</p><Link href="/properties" className="btn btn-primary mt-5">Clear filters</Link></div>
      )}
    </main>
  );
}
