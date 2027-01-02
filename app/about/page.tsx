import Link from "next/link";
import { Building2, Search, ShieldCheck, Users, ArrowRight } from "lucide-react";

const values = [
  { icon: Search, title: "Discover with clarity", text: "Explore homes, plots, rentals and commercial spaces with practical search and comparison tools." },
  { icon: Users, title: "Connect directly", text: "Find property listings and connect with the owners or agents who published them." },
  { icon: ShieldCheck, title: "Make informed choices", text: "Review listing details, photos and available information before arranging a visit or making a decision." },
];

export default function AboutPage() {
  return <main className="min-h-screen">
    <section className="bg-[#10243a] text-white"><div className="container grid gap-10 py-16 md:grid-cols-[1.3fr_.7fr] md:items-center md:py-24">
      <div><p className="text-sm font-bold uppercase tracking-[.2em] text-emerald-300">About Dhathriva</p><h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">Property decisions should feel simpler.</h1><p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">Dhathriva is a property marketplace designed to help people discover, compare and list residential, rental, commercial and land properties in one place.</p><Link href="/properties" className="btn btn-primary mt-8">Explore properties <ArrowRight size={17} className="ml-2" /></Link></div>
      <div className="rounded-3xl border border-white/10 bg-white/5 p-8"><Building2 size={42} className="text-emerald-300"/><p className="mt-5 text-2xl font-bold">Dhathriva</p><p className="mt-2 leading-7 text-slate-300">Find your place. Compare your options. Move forward with confidence.</p></div>
    </div></section>
    <section className="container py-16"><div className="max-w-2xl"><p className="text-sm font-bold uppercase tracking-widest text-emerald-700">What we do</p><h2 className="mt-3 text-3xl font-extrabold text-[#10243a]">A useful starting point for your property journey</h2><p className="mt-4 leading-7 text-slate-600">Whether you are looking to buy a home, find a rental, explore commercial space or list land, Dhathriva brings property discovery tools together in a straightforward experience.</p></div><div className="mt-10 grid gap-5 md:grid-cols-3">{values.map(({icon:Icon,title,text})=><article key={title} className="card p-6"><div className="inline-flex rounded-xl bg-emerald-50 p-3 text-emerald-700"><Icon size={24}/></div><h3 className="mt-5 text-lg font-bold text-[#10243a]">{title}</h3><p className="mt-2 leading-7 text-slate-600">{text}</p></article>)}</div></section>
    <section className="container pb-16"><div className="flex flex-col gap-5 rounded-2xl bg-emerald-50 p-8 md:flex-row md:items-center md:justify-between"><div><h2 className="text-2xl font-extrabold text-[#10243a]">Have a property to list?</h2><p className="mt-2 text-slate-600">Share your listing with people searching for their next place.</p></div><Link href="/sell" className="btn btn-primary">Post a property</Link></div></section>
  </main>;
}
