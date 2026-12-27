import Link from "next/link";
import { ArrowRight, Building2, CheckCircle2, Home as HomeIcon, MapPin, ShieldCheck, Store, Trees, TrendingUp } from "lucide-react";
import { PropertySearch } from "@/components/property-search";
import { createClient } from "@/lib/supabase/server";
import type { Property } from "@/lib/types";
import { HomePropertyCard } from "@/components/home-property-card";

async function getFeatured(): Promise<Property[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("properties").select("*").eq("status", "active").order("created_at", { ascending: false }).limit(3);
    return (data ?? []) as Property[];
  } catch {
    return [];
  }
}

const cities = ["Hyderabad", "Bhimavaram", "Eluru", "Vijayawada", "Visakhapatnam", "Rajahmundry", "Guntur", "Kakinada", "Warangal"];
const categories = [
  { title: "Homes & apartments", desc: "Apartments, villas and independent houses", icon: HomeIcon, href: "/properties?category=residential" },
  { title: "Plots & land", desc: "Residential plots and agricultural land", icon: Trees, href: "/properties?property_type=Plot" },
  { title: "Commercial spaces", desc: "Shops, offices and warehouses", icon: Store, href: "/properties?category=commercial" },
];

export default async function Home() {
  const featured = await getFeatured();
  return (
    <main>
      <section className="relative overflow-hidden bg-[#f1f7f4]">
        <div className="absolute -right-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-emerald-200/50 blur-3xl" />
        <div className="container relative py-14 md:py-20">
          <div className="mx-auto max-w-4xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[.16em] text-emerald-800">
              <ShieldCheck size={15} /> A simpler way to find property
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-[#10243a] md:text-6xl">
              Find a place to <span className="text-emerald-700">call yours.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600 md:text-lg">
              Buy, rent or list homes, plots and commercial properties across Andhra Pradesh and Telangana.
            </p>
          </div>
          <div className="mx-auto mt-9 max-w-5xl">
            <PropertySearch />
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-x-7 gap-y-2 text-sm font-medium text-slate-600">
            <span className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-700" /> Browse approved listings</span>
            <span className="flex items-center gap-2"><MapPin size={16} className="text-emerald-700" /> Search by city and locality</span>
            <span className="flex items-center gap-2"><Building2 size={16} className="text-emerald-700" /> Connect with listing owners</span>
          </div>
        </div>
      </section>

      <section className="container py-12 md:py-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-emerald-700">Explore property</p>
            <h2 className="mt-2 text-2xl font-extrabold text-[#10243a] md:text-3xl">What are you looking for?</h2>
          </div>
          <Link href="/properties" className="text-sm font-bold text-emerald-700">Browse all properties <ArrowRight size={15} className="inline" /></Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {categories.map(({ title, desc, icon: Icon, href }) => (
            <Link key={title} href={href} className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><Icon size={23} /></span>
              <h3 className="mt-5 text-lg font-extrabold text-[#10243a]">{title}</h3>
              <p className="mt-2 text-sm text-slate-500">{desc}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-700">Explore <ArrowRight size={15} className="transition group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white py-12 md:py-16">
        <div className="container">
          <div className="mb-7 flex items-end justify-between gap-3">
            <div><p className="text-sm font-bold uppercase tracking-wider text-emerald-700">Local property search</p><h2 className="mt-2 text-2xl font-extrabold text-[#10243a] md:text-3xl">Popular cities</h2></div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {cities.map((city) => (
              <Link key={city} href={`/properties?city=${encodeURIComponent(city)}`} className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-emerald-300 hover:bg-emerald-50/40">
                <MapPin size={18} className="mb-3 text-emerald-700" />
                <span className="font-bold text-[#10243a]">{city}</span>
                <span className="mt-1 block text-xs text-slate-500">View listings <ArrowRight size={12} className="inline" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container py-12 md:py-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-sm font-bold uppercase tracking-wider text-emerald-700">Fresh opportunities</p><h2 className="mt-2 text-2xl font-extrabold text-[#10243a] md:text-3xl">Recently listed properties</h2></div>
          <Link href="/properties" className="text-sm font-bold text-emerald-700">View all <ArrowRight size={15} className="inline" /></Link>
        </div>
        {featured.length ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
  {featured.map((property) => (
    <HomePropertyCard
      key={property.id}
      property={property}
    />
  ))}
</div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-9 text-center">
            <TrendingUp className="mx-auto text-emerald-700" size={30} />
            <h3 className="mt-3 text-lg font-bold text-[#10243a]">Be the first to list in your area</h3>
            <p className="mt-2 text-sm text-slate-500">Approved property listings will appear here automatically.</p>
            <Link href="/sell" className="btn btn-primary mt-5">List your property</Link>
          </div>
        )}
      </section>

      <section className="bg-[#10243a] py-12 text-white md:py-16">
        <div className="container grid gap-8 md:grid-cols-[1.3fr_1fr] md:items-center">
          <div><p className="text-sm font-bold uppercase tracking-wider text-emerald-300">List with Plotzy</p><h2 className="mt-3 text-3xl font-extrabold">Have a property to sell or rent?</h2><p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">Create a listing, add photos and property details, and track its review status from your dashboard.</p></div>
          <div className="flex flex-wrap gap-3 md:justify-end"><Link href="/sell" className="btn bg-emerald-600 text-white hover:bg-emerald-700">Post a property <ArrowRight size={16} className="ml-2" /></Link><Link href="/calculators" className="btn border border-white/30 text-white">Property calculators</Link></div>
        </div>
      </section>
    </main>
  );
}
