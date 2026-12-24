import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SellerResponse } from "@/components/seller-response";
import { VisitBuyerActions } from "@/components/visit-buyer-actions";

const money = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
const visitDate = (value: string) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(value));
const statusClass = (status: string) => ({
  pending: "bg-amber-50 text-amber-800",
  accepted: "bg-emerald-50 text-emerald-800",
  rejected: "bg-red-50 text-red-800",
  proposed: "bg-blue-50 text-blue-800",
  cancelled: "bg-slate-100 text-slate-600",
}[status] ?? "bg-slate-100 text-slate-700");

export default async function Dashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [propertiesResult, savedResult, enquiriesResult, visitsResult] = await Promise.all([
    supabase.from("properties").select("id,title,status,price").eq("owner_id", user.id).order("created_at", { ascending: false }),
    supabase.from("saved_properties").select("id,property_id,properties(id,title,price,city,locality)").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("property_enquiries").select("id,buyer_id,seller_id,message,status,seller_response,created_at,properties(title)").or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`).order("created_at", { ascending: false }),
    supabase.from("site_visits").select("id,status,preferred_at,proposed_at,seller_note,message,property_id,buyer_id,seller_id,properties(title)").or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`).order("preferred_at", { ascending: true }),
  ]);

  const properties = propertiesResult.data ?? [];
  const saved = savedResult.data ?? [];
  const enquiries = enquiriesResult.data ?? [];
  const visits = visitsResult.data ?? [];
  const received = enquiries.filter((item: any) => item.seller_id === user.id);
  const sent = enquiries.filter((item: any) => item.buyer_id === user.id);
  const receivedVisits = visits.filter((item: any) => item.seller_id === user.id);
  const requestedVisits = visits.filter((item: any) => item.buyer_id === user.id);

  return (
    <main className="container py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Plotzy portal</p><h1 className="mt-1 text-3xl font-extrabold text-[#10243a]">My Dashboard</h1><p className="mt-2 text-slate-500">Manage your buying and selling activity.</p></div>
        <Link href="/sell" className="btn btn-primary">Post property</Link>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[["My listings", properties.length, "/my-properties"], ["Saved properties", saved.length, "/saved"], ["Enquiries received", received.length, "#received"], ["Site visit requests", visits.length, "#visits"]].map(([label, count, href]) => (
          <Link key={String(label)} href={String(href)} className="card p-5"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-extrabold text-[#10243a]">{count}</p></Link>
        ))}
      </div>

      <section className="mt-9">
        <h2 className="text-xl font-bold">My property listings</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {properties.map((property: any) => <div key={property.id} className="card flex items-center justify-between gap-3 p-4"><div><Link href={`/properties/${property.id}`} className="font-bold hover:text-emerald-700">{property.title}</Link><p className="mt-1 text-sm text-slate-500">{money(Number(property.price))} · <span className="capitalize">{property.status}</span></p></div><Link href={`/properties/${property.id}/edit`} className="text-sm font-bold text-emerald-700">Edit</Link></div>)}
          {!properties.length && <p className="muted">You have not posted any properties yet.</p>}
        </div>
      </section>

      <section id="received" className="mt-9">
        <h2 className="text-xl font-bold">Buyer enquiries received</h2>
        <div className="mt-3 space-y-3">
          {received.map((item: any) => <div key={item.id} className="card p-4"><p className="font-bold">{item.properties?.title}</p><p className="mt-1 text-sm text-slate-600">Buyer reference: {item.buyer_id.slice(0, 8)}</p><p className="mt-2">{item.message}</p><span className="mt-2 inline-block text-xs font-bold uppercase text-emerald-700">{item.status}</span>{item.seller_response && <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm">Your response: {item.seller_response}</p>}<SellerResponse id={item.id} kind="enquiry" status={item.status} /></div>)}
          {!received.length && <p className="muted">No buyer enquiries received yet.</p>}
        </div>
      </section>

      <section className="mt-9">
        <h2 className="text-xl font-bold">My enquiries</h2>
        <div className="mt-3 space-y-2">
          {sent.map((item: any) => <div key={item.id} className="card p-4"><p className="font-bold">{item.properties?.title}</p><p className="mt-1 text-sm">{item.message}</p><span className="mt-2 inline-block text-xs font-bold uppercase text-emerald-700">{item.status}</span>{item.seller_response && <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm">Seller response: {item.seller_response}</p>}</div>)}
          {!sent.length && <p className="muted">You have not sent any enquiries.</p>}
        </div>
      </section>

      <section id="visits" className="mt-9">
        <h2 className="text-xl font-bold">Site visit requests received</h2>
        <p className="mt-1 text-sm text-slate-500">Review requests from buyers and confirm or suggest another time.</p>
        <div className="mt-3 space-y-3">
          {receivedVisits.map((visit: any) => <div key={visit.id} className="card p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="font-bold">{visit.properties?.title}</p><p className="mt-1 text-sm text-slate-600">Requested: {visitDate(visit.preferred_at)}</p></div><span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusClass(visit.status)}`}>{visit.status}</span></div>{visit.message && <p className="mt-2 text-sm text-slate-700">Buyer message: {visit.message}</p>}{visit.seller_note && <p className="mt-2 text-sm text-slate-700">Your note: {visit.seller_note}</p>}<SellerResponse id={visit.id} kind="visit" status={visit.status} /></div>)}
          {!receivedVisits.length && <p className="muted">You have not received any site visit requests.</p>}
        </div>
      </section>

      <section className="mt-9">
        <h2 className="text-xl font-bold">My requested site visits</h2>
        <p className="mt-1 text-sm text-slate-500">Track seller confirmations and cancel a request if your plans change.</p>
        <div className="mt-3 space-y-3">
          {requestedVisits.map((visit: any) => <div key={visit.id} className="card p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="font-bold">{visit.properties?.title}</p><p className="mt-1 text-sm text-slate-600">Requested visit: {visitDate(visit.preferred_at)}</p>{visit.proposed_at && <p className="mt-1 text-sm font-semibold text-blue-700">Seller suggested: {visitDate(visit.proposed_at)}</p>}</div><span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusClass(visit.status)}`}>{visit.status}</span></div>{visit.seller_note && <p className="mt-2 rounded-lg bg-slate-50 p-3 text-sm">Seller message: {visit.seller_note}</p>}<VisitBuyerActions id={visit.id} status={visit.status} proposedAt={visit.proposed_at} /></div>)}
          {!requestedVisits.length && <p className="muted">You have not requested any site visits yet.</p>}
        </div>
      </section>
    </main>
  );
}
