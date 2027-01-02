import type { Metadata } from "next";
export const metadata: Metadata = { title: "Disclaimer | Dhathriva", description: "Important information about property listings and transactions on Dhathriva." };
export default function DisclaimerPage() {
  return <main className="container max-w-4xl py-12 md:py-16">
    <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">Legal</p>
    <h1 className="mt-3 text-4xl font-extrabold text-[#10243a]">Disclaimer</h1>
    <p className="mt-3 text-sm text-slate-500">Last updated: 1 January 2027</p>
    <div className="mt-8 space-y-7 leading-7 text-slate-600">
      <section><h2 className="text-xl font-bold text-[#10243a]">Property information</h2><p className="mt-3">Property details, prices, photographs, availability, ownership claims, amenities and location information are supplied by listing users or other sources. Dhathriva does not independently guarantee that every listing is accurate, complete, current or verified.</p></section>
      <section><h2 className="text-xl font-bold text-[#10243a]">No professional or transaction advice</h2><p className="mt-3">Content on Dhathriva is for general information and property discovery. It is not legal, financial, tax, valuation, investment or construction advice, and does not replace independent due diligence or professional advice.</p></section>
      <section><h2 className="text-xl font-bold text-[#10243a]">Verify before you transact</h2><p className="mt-3">Users should independently verify title and ownership, encumbrances, approvals, land-use permissions, boundaries, measurements, taxes, identity, property condition and all transaction documents with relevant authorities and qualified professionals before making a payment or commitment.</p></section>
      <section><h2 className="text-xl font-bold text-[#10243a]">Map locations and photographs</h2><p className="mt-3">Map pins, addresses and photographs are provided for convenience and may be approximate, incomplete or user-submitted. Visit and inspect a property and verify its exact location independently.</p></section>
      <section><h2 className="text-xl font-bold text-[#10243a]">External links and service availability</h2><p className="mt-3">Links and integrations to third-party websites or services are provided for convenience. Dhathriva does not control and is not responsible for their content, availability or practices.</p></section>
      <section><h2 className="text-xl font-bold text-[#10243a]">Contact</h2><p className="mt-3">If you identify a listing that appears misleading, inaccurate or unlawful, please report it through the Dhathriva <a className="font-semibold text-emerald-700 underline" href="/contact">Contact page</a>.</p></section>
    </div>
    <p className="mt-10 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-500">This disclaimer is a general draft and should be reviewed for the actual operation of the website and applicable law.</p>
  </main>;
}
