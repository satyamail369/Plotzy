import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SellerResponse } from "@/components/seller-response";
import { VisitBuyerActions } from "@/components/visit-buyer-actions";
import { DeletePropertyButton } from "@/components/delete-property-button";
import { EnquiryChat } from "@/components/enquiry-chat";

const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

const visitDate = (value: string) =>
  new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));

const statusClass = (status: string) =>
  ({
    pending: "bg-amber-50 text-amber-800",
    accepted: "bg-emerald-50 text-emerald-800",
    rejected: "bg-red-50 text-red-800",
    proposed: "bg-blue-50 text-blue-800",
    cancelled: "bg-slate-100 text-slate-600",
  }[status] ?? "bg-slate-100 text-slate-700");

type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
};

export default async function Dashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [
    propertiesResult,
    savedResult,
    enquiriesResult,
    visitsResult,
  ] = await Promise.all([
    supabase
      .from("properties")
      .select("id,title,status,price")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("saved_properties")
      .select("id,property_id,properties(id,title,price,city,locality)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("property_enquiries")
      .select(
        "id,buyer_id,seller_id,message,status,seller_response,created_at,property_title"
      )
      .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
      .order("created_at", { ascending: false }),

    supabase
      .from("site_visits")
      .select(
        "id,status,preferred_at,proposed_at,seller_note,message,property_id,property_title,buyer_id,seller_id"
      )
      .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
      .order("preferred_at", { ascending: true }),
  ]);

  const properties = propertiesResult.data ?? [];
  const saved = savedResult.data ?? [];
  const enquiries = enquiriesResult.data ?? [];
  const visits = visitsResult.data ?? [];

  const received = enquiries.filter((item: any) => item.seller_id === user.id);
  const sent = enquiries.filter((item: any) => item.buyer_id === user.id);
  const receivedVisits = visits.filter((item: any) => item.seller_id === user.id);
  const requestedVisits = visits.filter((item: any) => item.buyer_id === user.id);

  // Fetch the buyer profiles associated with enquiries and site-visit requests.
  // The profiles SELECT policy must allow property owners to read these buyers'
  // names and phone numbers; see the SQL policy supplied with this update.
  const buyerIds = Array.from(
    new Set(
      [
        ...received.map((item: any) => item.buyer_id),
        ...receivedVisits.map((item: any) => item.buyer_id),
      ].filter(Boolean)
    )
  );

  let buyerProfiles: Profile[] = [];
  if (buyerIds.length > 0) {
    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("id,full_name,phone")
      .in("id", buyerIds);

    if (profileError) {
      console.error("Could not load buyer contact details:", profileError.message);
    } else {
      buyerProfiles = (profileData ?? []) as Profile[];
    }
  }

  const buyerById = new Map(buyerProfiles.map((profile) => [profile.id, profile]));

  const contactDetails = (buyerId: string) => {
    const profile = buyerById.get(buyerId);
    return {
      name: profile?.full_name?.trim() || "Name unavailable",
      phone: profile?.phone?.trim() || "Phone number unavailable",
    };
  };

  return (
    <main className="container py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">
            Dhathriva portal
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-[#10243a]">
            My Dashboard
          </h1>
          <p className="mt-2 text-slate-500">
            Manage your buying and selling activity.
          </p>
        </div>
        <Link href="/sell" className="btn btn-primary">
          Post property
        </Link>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["My listings", properties.length, "/my-properties"],
          ["Saved properties", saved.length, "/saved"],
          ["Enquiries received", received.length, "#received"],
          ["Site visit requests", visits.length, "#visits"],
        ].map(([label, count, href]) => (
          <Link
            key={String(label)}
            href={String(href)}
            className="card p-5"
          >
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-3xl font-extrabold text-[#10243a]">
              {count}
            </p>
          </Link>
        ))}
      </div>

      <section className="mt-9">
        <h2 className="text-xl font-bold">My property listings</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {properties.map((property: any) => (
            <div
              key={property.id}
              className="card flex items-center justify-between gap-3 p-4"
            >
              <div>
                <Link
                  href={`/properties/${property.id}`}
                  className="font-bold hover:text-emerald-700"
                >
                  {property.title}
                </Link>
                <p className="mt-1 text-sm text-slate-500">
                  {money(Number(property.price))} ·{" "}
                  <span className="capitalize">{property.status}</span>
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <Link
                  href={`/properties/${property.id}/edit`}
                  className="text-sm font-bold text-emerald-700"
                >
                  Edit
                </Link>
                <DeletePropertyButton id={property.id} />
              </div>
            </div>
          ))}
          {!properties.length && (
            <p className="muted">You have not posted any properties yet.</p>
          )}
        </div>
      </section>

      <section id="received" className="mt-9">
        <h2 className="text-xl font-bold">Buyer enquiries received</h2>
        <div className="mt-3 space-y-3">
          {received.map((item: any) => {
            const buyer = contactDetails(item.buyer_id);
            return (
              <div key={item.id} id={`enquiry-${item.id}`} className="card p-4">
                <p className="font-bold">{item.property_title || "Property listing removed"}</p>
                <div className="mt-2 space-y-1 text-sm text-slate-600">
                  <p>
                    <span className="font-semibold text-slate-800">Buyer:</span>{" "}
                    {buyer.name}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-800">Phone:</span>{" "}
                    {buyer.phone !== "Phone number unavailable" ? (
                      <a
                        href={`tel:${buyer.phone}`}
                        className="font-semibold text-emerald-700 hover:underline"
                      >
                        {buyer.phone}
                      </a>
                    ) : (
                      buyer.phone
                    )}
                  </p>
                </div>
                <p className="mt-2">{item.message}</p>
                <span className="mt-2 inline-block text-xs font-bold uppercase text-emerald-700">
                  {item.status}
                </span>
                {item.seller_response && (
                  <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm">
                    Your response: {item.seller_response}
                  </p>
                )}
                <EnquiryChat enquiryId={item.id} currentUserId={user.id} />
              </div>
            );
          })}
          {!received.length && (
            <p className="muted">No buyer enquiries received yet.</p>
          )}
        </div>
      </section>

      <section className="mt-9">
        <h2 className="text-xl font-bold">My enquiries</h2>
        <div className="mt-3 space-y-2">
          {sent.map((item: any) => (
            <div key={item.id} id={`enquiry-${item.id}`} className="card p-4">
              <p className="font-bold">{item.property_title || "Property listing removed"}</p>
              <p className="mt-1 text-sm">{item.message}</p>
              <span className="mt-2 inline-block text-xs font-bold uppercase text-emerald-700">
                {item.status}
              </span>
              {item.seller_response && (
                <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm">
                  Seller response: {item.seller_response}
                </p>
              )}
              <EnquiryChat enquiryId={item.id} currentUserId={user.id} />
            </div>
          ))}
          {!sent.length && (
            <p className="muted">You have not sent any enquiries.</p>
          )}
        </div>
      </section>

      <section id="visits" className="mt-9">
        <h2 className="text-xl font-bold">Site visit requests received</h2>
        <p className="mt-1 text-sm text-slate-500">
          Review requests from buyers and confirm or suggest another time.
        </p>
        <div className="mt-3 space-y-3">
          {receivedVisits.map((visit: any) => {
            const buyer = contactDetails(visit.buyer_id);
            return (
              <div key={visit.id} className="card p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-bold">{visit.property_title || "Property listing removed"}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      Requested: {visitDate(visit.preferred_at)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusClass(
                      visit.status
                    )}`}
                  >
                    {visit.status}
                  </span>
                </div>
                <div className="mt-2 space-y-1 text-sm text-slate-600">
                  <p>
                    <span className="font-semibold text-slate-800">Buyer:</span>{" "}
                    {buyer.name}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-800">Phone:</span>{" "}
                    {buyer.phone !== "Phone number unavailable" ? (
                      <a
                        href={`tel:${buyer.phone}`}
                        className="font-semibold text-emerald-700 hover:underline"
                      >
                        {buyer.phone}
                      </a>
                    ) : (
                      buyer.phone
                    )}
                  </p>
                </div>
                {visit.message && (
                  <p className="mt-2 text-sm text-slate-700">
                    Buyer message: {visit.message}
                  </p>
                )}
                {visit.seller_note && (
                  <p className="mt-2 text-sm text-slate-700">
                    Your note: {visit.seller_note}
                  </p>
                )}
                <SellerResponse
                  id={visit.id}
                  kind="visit"
                  status={visit.status}
                />
              </div>
            );
          })}
          {!receivedVisits.length && (
            <p className="muted">You have not received any site visit requests.</p>
          )}
        </div>
      </section>

      <section className="mt-9">
        <h2 className="text-xl font-bold">My requested site visits</h2>
        <p className="mt-1 text-sm text-slate-500">
          Track seller confirmations and cancel a request if your plans change.
        </p>
        <div className="mt-3 space-y-3">
          {requestedVisits.map((visit: any) => (
            <div key={visit.id} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-bold">{visit.property_title || "Property listing removed"}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    Requested visit: {visitDate(visit.preferred_at)}
                  </p>
                  {visit.proposed_at && (
                    <p className="mt-1 text-sm font-semibold text-blue-700">
                      Seller suggested: {visitDate(visit.proposed_at)}
                    </p>
                  )}
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusClass(
                    visit.status
                  )}`}
                >
                  {visit.status}
                </span>
              </div>
              {visit.seller_note && (
                <p className="mt-2 rounded-lg bg-slate-50 p-3 text-sm">
                  Seller message: {visit.seller_note}
                </p>
              )}
              <VisitBuyerActions
                id={visit.id}
                status={visit.status}
                proposedAt={visit.proposed_at}
              />
            </div>
          ))}
          {!requestedVisits.length && (
            <p className="muted">You have not requested any site visits yet.</p>
          )}
        </div>
      </section>
    </main>
  );
}
