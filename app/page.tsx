
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Home,
  MapPin,
  ShieldCheck,
  Store,
  Trees,
  TrendingUp,
  BadgeCheck,
  Users,
  KeyRound,
} from "lucide-react";

import { PropertySearch } from "@/components/property-search";
import { createClient } from "@/lib/supabase/server";
import type { Property } from "@/lib/types";
import { HomePropertyCard } from "@/components/home-property-card";

export const metadata = {
  title: "Estorix – Buy, Sell & Rent Properties in Andhra Pradesh & Telangana",
  description:
    "Find verified residential properties, commercial spaces, houses and plots in Hyderabad, Vijayawada, Bhimavaram, Eluru and across Andhra Pradesh and Telangana.",
  openGraph: {
    title: "Estorix – Find Your Perfect Property",
    description:
      "Discover homes, plots and commercial properties across Andhra Pradesh and Telangana.",
    type: "website",
  },
};

async function getFeatured(): Promise<Property[]> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("properties")
      .select("*")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(3);

    if (error) {
      console.error("Featured properties error:", error.message);
      return [];
    }

    return (data ?? []) as Property[];
  } catch (error) {
    console.error("Unable to load featured properties:", error);
    return [];
  }
}

const locations = [
  "Bhimavaram",
  "Eluru",
  "Vijayawada",
  "Guntur",
  "Hyderabad",
  "Visakhapatnam",
];

const categories = [
  {
    title: "Residential",
    description: "Find your dream home, apartment or villa.",
    icon: Home,
    href: "/properties?category=residential",
    number: "01",
  },
  {
    title: "Commercial",
    description: "Explore offices, shops and business spaces.",
    icon: Store,
    href: "/properties?category=commercial",
    number: "02",
  },
  {
    title: "Agricultural & Plots",
    description: "Discover land, open plots and farmland.",
    icon: Trees,
    href: "/properties?category=agricultural",
    number: "03",
  },
];

export default async function HomePage() {
  const featured = await getFeatured();

  return (
    <main className="overflow-hidden bg-white">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#f0f6ff]">
        <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-blue-200/40 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-[400px] w-[400px] rounded-full bg-sky-200/40 blur-3xl" />

        <div className="container relative grid items-center gap-12 py-16 md:grid-cols-2 md:py-24">

          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-800">
              <ShieldCheck size={16} />
              Your trusted property destination
            </div>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight text-[#102b50] md:text-6xl">
              Find Your
              <br />
              Perfect
              <span className="text-blue-600"> Property.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-slate-600 md:text-lg">
              Discover homes, plots and commercial properties across
              Andhra Pradesh and Telangana. Your next property journey
              starts with Estorix.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/properties?listing_type=sale"
                className="btn bg-blue-700 px-7 py-3 text-white hover:bg-blue-800"
              >
                Explore Properties <ArrowRight size={17} className="ml-2" />
              </Link>

              <Link
                href="/sell"
                className="btn border border-blue-200 bg-white px-7 py-3 text-blue-800 hover:bg-blue-50"
              >
                Sell Your Property
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-slate-600">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-blue-600" />
                Verified listings
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-blue-600" />
                Local properties
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-blue-600" />
                Direct enquiries
              </span>
            </div>
          </div>

          {/* HERO VISUAL */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -right-5 -top-5 h-full w-full rounded-[32px] bg-blue-200/50" />

            <div className="relative overflow-hidden rounded-[32px] border border-blue-100 bg-white p-5 shadow-2xl shadow-blue-900/10">

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                    ESTORIX PROPERTY
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold text-[#102b50]">
                    Find a place to call home
                  </h2>
                </div>
                <span className="rounded-xl bg-blue-50 p-3 text-blue-700">
                  <Building2 size={27} />
                </span>
              </div>

              <div className="mt-5 overflow-hidden rounded-2xl bg-gradient-to-br from-blue-100 via-sky-50 to-blue-200 p-5">
                <div className="flex h-64 items-end justify-center gap-3 overflow-hidden">
                  <div className="h-36 w-20 rounded-t-lg bg-blue-400 shadow-lg" />
                  <div className="relative h-52 w-32 rounded-t-xl bg-blue-700 shadow-xl">
                    <div className="grid grid-cols-2 gap-3 p-4">
                      {Array.from({ length: 8 }).map((_, i) => (
                        <div
                          key={i}
                          className="h-7 rounded-sm bg-sky-100/90"
                        />
                      ))}
                    </div>
                  </div>
                  <div className="h-44 w-24 rounded-t-lg bg-sky-500 shadow-lg">
                    <div className="grid grid-cols-2 gap-2 p-3">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <div
                          key={i}
                          className="h-6 rounded-sm bg-white/80"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-center">
                  <Home className="mx-auto text-blue-700" size={21} />
                  <p className="mt-2 text-xs font-bold text-slate-700">Homes</p>
                </div>
                <div className="rounded-xl bg-blue-50 p-3 text-center">
                  <Building2 className="mx-auto text-blue-700" size={21} />
                  <p className="mt-2 text-xs font-bold text-slate-700">Spaces</p>
                </div>
                <div className="rounded-xl bg-blue-50 p-3 text-center">
                  <Trees className="mx-auto text-blue-700" size={21} />
                  <p className="mt-2 text-xs font-bold text-slate-700">Plots</p>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-6 -left-5 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:flex">
              <span className="rounded-full bg-green-100 p-3 text-green-700">
                <BadgeCheck size={24} />
              </span>
              <div>
                <p className="text-sm font-extrabold text-[#102b50]">
                  Property Discovery
                </p>
                <p className="text-xs text-slate-500">
                  Across AP & Telangana
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* PROPERTY SEARCH */}
        <div className="container relative pb-12">
          <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-xl shadow-blue-900/5 md:p-6">
            <div className="mb-4">
              <h2 className="text-xl font-extrabold text-[#102b50]">
                Search properties
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Find the right property at the right location.
              </p>
            </div>
            <PropertySearch />
          </div>
        </div>
      </section>

      {/* PROPERTY CATEGORIES */}
      <section className="container py-16 md:py-20">
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
            Explore properties
          </p>
          <h2 className="mt-3 text-3xl font-extrabold text-[#102b50] md:text-4xl">
            Find what you are looking for
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-slate-500">
            From your dream home to your next investment opportunity,
            explore properties that match your goals.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {categories.map(({ title, description, icon: Icon, href, number }) => (
            <Link
              key={title}
              href={href}
              className="group rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-2 hover:border-blue-300 hover:shadow-xl"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-2xl bg-blue-50 p-4 text-blue-700 transition group-hover:bg-blue-700 group-hover:text-white">
                  <Icon size={30} />
                </span>
                <span className="text-3xl font-extrabold text-slate-100">
                  {number}
                </span>
              </div>

              <h3 className="mt-7 text-xl font-extrabold text-[#102b50]">
                {title}
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                {description}
              </p>

              <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-blue-700">
                Explore properties
                <ArrowRight size={17} className="transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* POPULAR LOCATIONS */}
      <section className="bg-[#f4f8ff] py-16 md:py-20">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                Discover local markets
              </p>
              <h2 className="mt-3 text-3xl font-extrabold text-[#102b50]">
                Popular locations
              </h2>
              <p className="mt-3 text-sm text-slate-500">
                Explore properties in popular cities across two states.
              </p>
            </div>
            <Link
              href="/properties"
              className="text-sm font-bold text-blue-700 hover:text-blue-900"
            >
              View all locations <ArrowRight className="ml-1 inline" size={16} />
            </Link>
          </div>

          <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {locations.map((city) => (
              <Link
                key={city}
                href={`/properties?city=${encodeURIComponent(city)}`}
                className="group rounded-xl border border-blue-100 bg-white p-5 transition hover:-translate-y-1 hover:border-blue-400 hover:shadow-lg"
              >
                <MapPin size={23} className="text-blue-600" />
                <h3 className="mt-4 text-sm font-extrabold text-[#102b50]">
                  {city}
                </h3>
                <p className="mt-2 text-xs font-medium text-slate-500">
                  Explore listings
                  <ArrowRight
                    size={13}
                    className="ml-1 inline transition group-hover:translate-x-1"
                  />
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PROPERTIES */}
      <section className="container py-16 md:py-20">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
              Latest opportunities
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-[#102b50]">
              Recently listed properties
            </h2>
            <p className="mt-3 text-sm text-slate-500">
              Discover the latest approved property listings.
            </p>
          </div>

          <Link
            href="/properties"
            className="text-sm font-bold text-blue-700"
          >
            View all properties <ArrowRight className="ml-1 inline" size={16} />
          </Link>
        </div>

        {featured.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((property) => (
              <HomePropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
            <TrendingUp className="mx-auto text-blue-600" size={35} />
            <h3 className="mt-4 text-xl font-extrabold text-[#102b50]">
              New opportunities are coming
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Approved property listings will appear here automatically.
            </p>
            <Link href="/sell" className="btn btn-primary mt-6">
              List your property
            </Link>
          </div>
        )}
      </section>

      {/* TRUST SECTION */}
      <section className="bg-[#102b50] py-16 text-white md:py-20">
        <div className="container">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-blue-300">
              Why Estorix
            </p>
            <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
              Property search made simpler
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-blue-100/80">
              A convenient platform to discover property opportunities
              and connect with property owners across AP and Telangana.
            </p>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            <div className="text-center">
              <ShieldCheck className="mx-auto text-blue-300" size={38} />
              <h3 className="mt-4 font-extrabold">Review process</h3>
              <p className="mt-2 text-sm leading-6 text-blue-100/70">
                Listings can be reviewed and approved before publication.
              </p>
            </div>

            <div className="text-center">
              <Users className="mx-auto text-blue-300" size={38} />
              <h3 className="mt-4 font-extrabold">Direct connections</h3>
              <p className="mt-2 text-sm leading-6 text-blue-100/70">
                Connect with property owners and listing contacts.
              </p>
            </div>

            <div className="text-center">
              <KeyRound className="mx-auto text-blue-300" size={38} />
              <h3 className="mt-4 font-extrabold">More choices</h3>
              <p className="mt-2 text-sm leading-6 text-blue-100/70">
                Explore residential, commercial and land opportunities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SELL CTA */}
      <section className="container py-16 md:py-20">
        <div className="flex flex-col justify-between gap-7 rounded-3xl bg-gradient-to-r from-blue-700 to-blue-900 p-8 text-white shadow-xl md:flex-row md:items-center md:p-12">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-blue-200">
              Sell or rent with Estorix
            </p>
            <h2 className="mt-3 text-3xl font-extrabold">
              Have a property to list?
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-blue-100">
              Showcase your property, add photos and details, and manage
              enquiries from your account dashboard.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/sell"
              className="btn bg-white px-6 py-3 text-blue-800 hover:bg-blue-50"
            >
              Post a property <ArrowRight size={17} className="ml-2" />
            </Link>
            <Link
              href="/dashboard"
              className="btn border border-white/40 px-6 py-3 text-white hover:bg-white/10"
            >
              My Dashboard
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
