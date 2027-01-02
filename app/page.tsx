import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Home,
  MapPin,
  ShieldCheck,
  Store,
  Trees,
  Users,
} from "lucide-react";

import { PropertySearch } from "@/components/property-search";
import { createClient } from "@/lib/supabase/server";
import type { Property } from "@/lib/types";
import { HomePropertyCard } from "@/components/home-property-card";

// The homepage loads featured listings through the cookie-aware Supabase server client.
// Mark it dynamic so Next.js does not try to prerender a request that uses cookies().
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dhathriva | Find Your Perfect Property",
  description:
    "Buy, sell and rent homes, plots and commercial properties across Andhra Pradesh and Telangana. Explore property listings on Dhathriva.",
  openGraph: {
    title: "Dhathriva | Find Your Perfect Property",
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
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(3);

    if (error) {
      console.error("Dhathriva featured properties:", error.message);
      return [];
    }
    return (data ?? []) as Property[];
  } catch (error) {
    console.error("Unable to load Dhathriva featured properties:", error);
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
    description: "Find apartments, villas and independent homes.",
    href: "/properties?category=residential",
    icon: Home,
    accent: "from-sky-100 to-blue-50",
  },
  {
    title: "Commercial",
    description: "Explore offices, shops and business spaces.",
    href: "/properties?category=commercial",
    icon: Store,
    accent: "from-blue-100 to-indigo-50",
  },
  {
    title: "Agricultural & Plots",
    description: "Discover open plots, farmland and land opportunities.",
    href: "/properties?category=agricultural",
    icon: Trees,
    accent: "from-emerald-100 to-teal-50",
  },
];

export default async function HomePage() {
  const featured = await getFeatured();

  return (
    <main className="dhathriva-home overflow-hidden bg-white">
      {/* Hero and property search */}
      <section className="dhathriva-hero relative isolate">
        <div className="container relative z-10 grid items-center gap-8 py-12 md:min-h-[430px] md:grid-cols-[0.95fr_1.05fr] md:py-16">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/90 px-4 py-2 text-xs font-bold uppercase tracking-[0.13em] text-blue-800 shadow-sm">
              <ShieldCheck size={15} />
              Your property journey starts here
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-[#102b50] sm:text-5xl lg:text-[58px]">
              Find Your
              <br />
              <span className="text-blue-700">Perfect</span> Property.
            </h1>

            <p className="mt-5 max-w-lg text-base leading-7 text-slate-700 md:text-lg">
              Discover homes, plots and commercial properties across Andhra
              Pradesh and Telangana.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/properties?listing_type=sale"
                className="dhathriva-primary-btn"
              >
                Explore Properties <ArrowRight size={17} />
              </Link>
              <Link href="/sell" className="dhathriva-secondary-btn">
                Sell Your Property
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold text-[#17385f]">
              <span className="inline-flex items-center gap-2">
                <BadgeCheck size={18} className="text-emerald-600" />
                Reviewed listings
              </span>
              <span className="inline-flex items-center gap-2">
                <Users size={18} className="text-blue-700" />
                Direct enquiries
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin size={18} className="text-blue-700" />
                Local search
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[650px]">
            <div className="absolute -inset-3 -z-10 rounded-[2rem] bg-blue-200/60 blur-2xl" />
            <div className="relative overflow-hidden rounded-[1.8rem] border border-white shadow-2xl shadow-blue-950/20">
              <Image
                src="/images/dhathriva-hero.jpg"
                alt="Modern luxury home with a welcoming family"
                width={886}
                height={384}
                priority
                className="h-[270px] w-full object-cover object-[78%_center] sm:h-[340px] sm:object-center md:h-[390px]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071e3e]/75 to-transparent p-5 pt-16 text-white">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-100">
                  Dream · Search · Own
                </p>
                <p className="mt-1 text-xl font-extrabold sm:text-2xl">
                  Find a place to call yours.
                </p>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-3 hidden items-center gap-3 rounded-xl border border-blue-100 bg-white px-4 py-3 shadow-xl sm:flex">
              <span className="rounded-full bg-emerald-50 p-2 text-emerald-700">
                <CheckCircle2 size={22} />
              </span>
              <span>
                <span className="block text-sm font-extrabold text-[#102b50]">
                  Simple property discovery
                </span>
                <span className="block text-xs text-slate-500">
                  Across AP & Telangana
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="container relative z-20 pb-10">
          <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-xl shadow-blue-950/10 sm:p-6">
            <div className="mb-3">
              <h2 className="text-xl font-extrabold text-[#102b50]">
                Search properties
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Search by city, property type and budget.
              </p>
            </div>
            <PropertySearch />
          </div>
        </div>
      </section>

      {/* Free-to-use promise */}
      <section className="container pt-8 md:pt-10">
        <div className="relative overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-blue-50 px-6 py-7 shadow-sm md:px-9 md:py-8">
          <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-emerald-200/30 blur-2xl" />
          <div className="relative grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.12em] text-emerald-800">
                <BadgeCheck size={15} /> 100% free on Dhathriva
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#102b50] sm:text-3xl">
                Find properties. Connect directly. Pay nothing.
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 md:text-base">
                Dhathriva makes property discovery simple and accessible. Post your property or contact owners about a listing without paying platform fees. No posting charges. No contact charges. Just a simpler way to buy, sell or rent.
              </p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-[#17385f]">
                <span className="inline-flex items-center gap-2"><CheckCircle2 size={17} className="text-emerald-600" /> Free property posting</span>
                <span className="inline-flex items-center gap-2"><CheckCircle2 size={17} className="text-emerald-600" /> Free owner contact</span>
                <span className="inline-flex items-center gap-2"><CheckCircle2 size={17} className="text-emerald-600" /> No platform fees</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 md:flex-col">
              <Link href="/sell" className="dhathriva-primary-btn">Post for free <ArrowRight size={16} /></Link>
              <Link href="/properties" className="dhathriva-secondary-btn">Find a property</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container py-14 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="dhathriva-eyebrow">Explore property</p>
            <h2 className="dhathriva-section-title">
              What are you looking for?
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Explore property choices for living, business and investment.
            </p>
          </div>
          <Link href="/properties" className="dhathriva-text-link">
            Browse all properties <ArrowRight size={16} />
          </Link>
        </div>

        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {categories.map(({ title, description, href, icon: Icon, accent }) => (
            <Link key={title} href={href} className="dhathriva-category-card group">
              <span className={`dhathriva-category-icon bg-gradient-to-br ${accent}`}>
                <Icon size={28} />
              </span>
              <span className="block">
                <span className="block text-lg font-extrabold text-[#102b50]">
                  {title}
                </span>
                <span className="mt-2 block text-sm leading-6 text-slate-500">
                  {description}
                </span>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-blue-700">
                  Explore <ArrowRight size={15} className="transition group-hover:translate-x-1" />
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Locations */}
      <section className="bg-[#f0f6ff] py-12 md:py-14">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="dhathriva-eyebrow">Discover local markets</p>
              <h2 className="dhathriva-section-title">Popular locations</h2>
              <p className="mt-2 text-sm text-slate-500">
                Explore property listings across Andhra Pradesh and Telangana.
              </p>
            </div>
            <Link href="/properties" className="dhathriva-text-link">
              View all cities <ArrowRight size={16} />
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {locations.map((city) => (
              <Link
                key={city}
                href={`/properties?city=${encodeURIComponent(city)}`}
                className="group rounded-xl border border-blue-100 bg-white p-4 transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                  <MapPin size={19} />
                </span>
                <span className="mt-3 block text-sm font-extrabold text-[#102b50]">
                  {city}
                </span>
                <span className="mt-1 block text-xs text-slate-500">
                  View listings <ArrowRight size={12} className="ml-1 inline" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Recently listed properties */}
      <section className="container py-14 md:py-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="dhathriva-eyebrow">Fresh opportunities</p>
            <h2 className="dhathriva-section-title">Recently listed properties</h2>
            <p className="mt-2 text-sm text-slate-500">
              The latest active listings published on Dhathriva.
            </p>
          </div>
          <Link href="/properties" className="dhathriva-text-link">
            View all properties <ArrowRight size={16} />
          </Link>
        </div>

        {featured.length ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((property) => (
              <HomePropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
            <Building2 className="mx-auto text-blue-700" size={34} />
            <h3 className="mt-3 text-lg font-extrabold text-[#102b50]">
              New property listings are coming
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Active and approved listings will appear here automatically.
            </p>
            <Link href="/sell" className="dhathriva-primary-btn mt-5">
              List your property <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </section>

      {/* Trust section */}
      <section className="bg-[#092b59] py-14 text-white md:py-16">
        <div className="container">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-300">
              Why choose Dhathriva?
            </p>
            <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
              A smarter way to find and list property.
            </h2>
            <p className="mt-3 text-sm leading-7 text-blue-100/80">
              Explore property options, review listing details and connect with
              owners through one convenient platform.
            </p>
          </div>

          <div className="mt-9 grid gap-7 sm:grid-cols-3">
            <div className="dhathriva-trust-item">
              <ShieldCheck size={34} />
              <h3>Review process</h3>
              <p>Listings can be reviewed before they are published.</p>
            </div>
            <div className="dhathriva-trust-item">
              <Users size={34} />
              <h3>Direct enquiries</h3>
              <p>Connect with property owners and listing contacts.</p>
            </div>
            <div className="dhathriva-trust-item">
              <Building2 size={34} />
              <h3>More property choices</h3>
              <p>Explore residential, commercial and land listings.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Seller call to action */}
      <section className="container py-14 md:py-16">
        <div className="flex flex-col justify-between gap-6 rounded-3xl bg-gradient-to-r from-blue-700 to-[#092b59] p-8 text-white shadow-xl md:flex-row md:items-center md:p-11">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-200">
              List with Dhathriva
            </p>
            <h2 className="mt-3 text-3xl font-extrabold">
              Have a property to sell or rent?
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-blue-100">
              Create a listing, add photos and property details, and manage
              enquiries from your account.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/sell"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-blue-800 transition hover:bg-blue-50"
            >
              Post a property <ArrowRight size={16} />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center rounded-lg border border-white/40 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
            >
              My Dashboard
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
