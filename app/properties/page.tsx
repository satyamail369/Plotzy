
import Link from "next/link";
import { SearchX, ChevronLeft, ChevronRight, SlidersHorizontal, MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Property } from "@/lib/types";
import { PropertyCard } from "@/components/property-card";
import { PropertyMapView } from "@/components/property-map-view";

const PAGE_SIZE = 24;

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function Properties({ searchParams }: Props) {
  const params = await searchParams;

  const get = (key: string) =>
    typeof params[key] === "string" ? String(params[key]).trim() : "";

  const view = get("view") === "map" ? "map" : "list";

  const requestedPage = Math.max(
    1,
    Number.parseInt(get("page") || "1", 10) || 1
  );

  const supabase = await createClient();

  const buildQuery = () => {
    let query = supabase
      .from("properties")
      .select("*", { count: "exact" })
      .eq("status", "active")
      .gt("expires_at", new Date().toISOString());

    if (get("city")) query = query.ilike("city", `%${get("city")}%`);
    if (get("locality")) query = query.ilike("locality", `%${get("locality")}%`);
    if (get("listing_type")) query = query.eq("listing_type", get("listing_type"));
    if (get("category")) query = query.eq("category", get("category"));
    if (get("property_type")) {
      query = query.ilike("property_type", `%${get("property_type")}%`);
    }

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
          query =
            operation === "gte"
              ? query.gte(column, number)
              : query.lte(column, number);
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

  const makeViewUrl = (nextView: "list" | "map") => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (key !== "page" && key !== "view" && typeof value === "string" && value.trim()) {
        search.set(key, value.trim());
      }
    }
    if (currentPage > 1) search.set("page", String(currentPage));
    if (nextView === "map") search.set("view", "map");
    const queryString = search.toString();
    return queryString ? `/properties?${queryString}` : "/properties";
  };

  return (
    <main className="container py-8">
      {/* Page heading */}
      <div className="mb-7">
        <p className="text-sm font-bold uppercase tracking-wider text-emerald-700">
          Dhathriva Property Marketplace
        </p>

        <h1 className="mt-2 text-2xl font-extrabold text-[#10243a] sm:text-3xl">
          Find your next property
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          {totalCount.toLocaleString("en-IN")} matching active listings
          {totalCount > 0
            ? ` · Showing ${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(
                currentPage * PAGE_SIZE,
                totalCount
              )}`
            : ""}
        </p>
      </div>

      {/* LEFT FILTERS + RIGHT RESULTS */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">

        {/* LEFT FILTER SIDEBAR */}
        <aside className="w-full">
          <form
            action="/properties"
            method="get"
            className="card space-y-5 p-5 lg:sticky lg:top-24"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="flex items-center gap-2 font-bold text-[#10243a]">
                <SlidersHorizontal size={18} />
                Filters
              </h2>

              <Link
                href="/properties"
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                Clear all
              </Link>
            </div>

            {/* Listing type */}
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-800">
                Looking to
              </label>

              <select
                className="field w-full"
                name="listing_type"
                defaultValue={get("listing_type")}
              >
                <option value="">Buy or rent</option>
                <option value="sale">Buy</option>
                <option value="rent">Rent</option>
              </select>
            </div>

            {/* Location */}
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
                <MapPin size={16} />
                Location
              </h3>

              <input
                className="field w-full"
                name="city"
                placeholder="Enter city"
                defaultValue={get("city")}
              />

              <input
                className="field w-full"
                name="locality"
                placeholder="Enter locality"
                defaultValue={get("locality")}
              />
            </div>

            {/* Category */}
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-800">
                Property category
              </label>

              <select
                className="field w-full"
                name="category"
                defaultValue={get("category")}
              >
                <option value="">All categories</option>
                <option value="residential">Residential</option>
                <option value="commercial">Commercial</option>
                <option value="agricultural">Agricultural</option>
              </select>
            </div>

            {/* Property type */}
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-800">
                Property type
              </label>

              <input
                className="field w-full"
                name="property_type"
                placeholder="e.g. Plot, Apartment, House"
                defaultValue={get("property_type")}
              />
            </div>

            {/* Budget */}
            <div>
              <h3 className="mb-2 text-sm font-bold text-slate-800">
                Budget (₹)
              </h3>

              <div className="grid grid-cols-2 gap-2">
                <input
                  className="field min-w-0 w-full"
                  name="min_price"
                  type="number"
                  min="0"
                  placeholder="Min price"
                  defaultValue={get("min_price")}
                />

                <input
                  className="field min-w-0 w-full"
                  name="max_price"
                  type="number"
                  min="0"
                  placeholder="Max price"
                  defaultValue={get("max_price")}
                />
              </div>
            </div>

            {/* Area */}
            <div>
              <h3 className="mb-2 text-sm font-bold text-slate-800">
                Area
              </h3>

              <div className="grid grid-cols-2 gap-2">
                <input
                  className="field min-w-0 w-full"
                  name="min_area"
                  type="number"
                  min="0"
                  placeholder="Min area"
                  defaultValue={get("min_area")}
                />

                <input
                  className="field min-w-0 w-full"
                  name="max_area"
                  type="number"
                  min="0"
                  placeholder="Max area"
                  defaultValue={get("max_area")}
                />
              </div>
            </div>

            {/* Bedrooms */}
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-800">
                Bedrooms
              </label>

              <select
                className="field w-full"
                name="bedrooms"
                defaultValue={get("bedrooms")}
              >
                <option value="">Any bedrooms</option>
                <option value="1">1+ bedrooms</option>
                <option value="2">2+ bedrooms</option>
                <option value="3">3+ bedrooms</option>
                <option value="4">4+ bedrooms</option>
              </select>
            </div>

            {/* Buttons */}
            <div className="space-y-2 border-t border-slate-100 pt-4">
              <button
                type="submit"
                className="btn btn-primary w-full"
              >
                Apply Filters
              </button>

              <Link
                href="/properties"
                className="btn btn-outline block w-full text-center"
              >
                Reset Filters
              </Link>
            </div>
          </form>
        </aside>

        {/* RIGHT PROPERTY RESULTS */}
        <section className="min-w-0">

          {/* Results heading */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div>
              <h2 className="font-bold text-[#10243a]">
                Property Listings
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {totalCount.toLocaleString("en-IN")} properties found
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link href={makeViewUrl("list")} className={`rounded-lg px-3 py-2 text-xs font-bold ${view === "list" ? "bg-emerald-700 text-white" : "border border-slate-200 text-slate-600"}`}>List view</Link>
              <Link href={makeViewUrl("map")} className={`rounded-lg px-3 py-2 text-xs font-bold ${view === "map" ? "bg-emerald-700 text-white" : "border border-slate-200 text-slate-600"}`}>Map view</Link>
            </div>
          </div>

          {error ? (
            <div className="card p-8 text-center">
              <h2 className="font-bold">Unable to load listings</h2>
              <p className="mt-2 text-sm text-slate-500">
                {error.message}
              </p>
            </div>
          ) : rows.length ? (
            <>
              {view === "map" ? (
                <PropertyMapView properties={rows} />
              ) : (
                <div className="space-y-4">
                  {rows.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <nav
                  aria-label="Property listing pages"
                  className="mt-8 flex flex-wrap items-center justify-center gap-2"
                >
                  {currentPage > 1 ? (
                    <Link
                      href={makePageUrl(currentPage - 1)}
                      rel="prev"
                      className="btn btn-outline"
                    >
                      <ChevronLeft size={17} className="mr-1" />
                      Previous
                    </Link>
                  ) : (
                    <span className="btn btn-outline cursor-not-allowed opacity-40">
                      <ChevronLeft size={17} className="mr-1" />
                      Previous
                    </span>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-1">
                    {Array.from(
                      { length: totalPages },
                      (_, index) => index + 1
                    )
                      .filter(
                        (page) =>
                          page === 1 ||
                          page === totalPages ||
                          Math.abs(page - currentPage) <= 2
                      )
                      .map((page, index, visiblePages) => (
                        <span key={page} className="contents">
                          {index > 0 &&
                            page - visiblePages[index - 1] > 1 && (
                              <span className="px-1 text-slate-400">
                                …
                              </span>
                            )}

                          <Link
                            href={makePageUrl(page)}
                            aria-current={
                              page === currentPage ? "page" : undefined
                            }
                            className={`flex h-10 min-w-10 items-center justify-center rounded-lg px-3 text-sm font-bold ${
                              page === currentPage
                                ? "bg-[#079669] text-white"
                                : "border border-slate-200 bg-white text-slate-700 hover:bg-emerald-50"
                            }`}
                          >
                            {page}
                          </Link>
                        </span>
                      ))}
                  </div>

                  {currentPage < totalPages ? (
                    <Link
                      href={makePageUrl(currentPage + 1)}
                      rel="next"
                      className="btn btn-outline"
                    >
                      Next
                      <ChevronRight size={17} className="ml-1" />
                    </Link>
                  ) : (
                    <span className="btn btn-outline cursor-not-allowed opacity-40">
                      Next
                      <ChevronRight size={17} className="ml-1" />
                    </span>
                  )}
                </nav>
              )}

              <p className="mt-3 text-center text-xs text-slate-500">
                Page {currentPage} of {totalPages} · {PAGE_SIZE} properties per page
              </p>
            </>
          ) : (
            <div className="card p-12 text-center">
              <SearchX
                className="mx-auto text-slate-400"
                size={34}
              />

              <h2 className="mt-4 text-xl font-bold text-[#10243a]">
                No matching properties yet
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Try changing your filters or check again later.
              </p>

              <Link
                href="/properties"
                className="btn btn-primary mt-5"
              >
                Clear filters
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
