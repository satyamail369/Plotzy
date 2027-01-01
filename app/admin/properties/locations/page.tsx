import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminPropertyLocationManager } from "@/components/admin-property-location-manager";

export default async function AdminPropertyLocationsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") redirect("/");
  const { data, error } = await supabase.from("properties")
    .select("id,title,locality,city,district,state,postal_code,latitude,longitude,status,property_type")
    .order("created_at", { ascending: false }).limit(500);
  if (error) return <main className="container py-12"><h1 className="text-2xl font-bold">Property locations</h1><p className="mt-3 text-red-700">Could not load listings: {error.message}</p></main>;
  return <main className="container py-10">
    <a href="/admin/properties" className="text-sm font-semibold text-emerald-700">← Back to admin approvals</a>
    <p className="mt-5 text-sm font-bold uppercase tracking-wider text-emerald-700">Administration</p>
    <h1 className="mt-2 text-3xl font-extrabold text-[#10243a]">Manage property map locations</h1>
    <p className="mt-2 max-w-3xl text-sm text-slate-600">Choose any listing, search for its address or click the map to place a pin. Save the selected coordinates to make the listing appear at its correct map location.</p>
    <AdminPropertyLocationManager properties={data ?? []} />
  </main>;
}
