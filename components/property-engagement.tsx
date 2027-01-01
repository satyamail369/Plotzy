"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

type Props = { propertyId: string; sellerId: string };

function localToday() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export function PropertyEngagement({ propertyId, sellerId }: Props) {
  const [message, setMessage] = useState("I am interested in this property. Please share more details.");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [busy, setBusy] = useState<"enquiry" | "visit" | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState(false);
  const router = useRouter();

  async function submit(kind: "enquiry" | "visit") {
    setNotice("");
    setError(false);
    if (message.trim().length < 10) {
      setNotice("Please enter at least 10 characters in your message.");
      setError(true);
      return;
    }
    if (kind === "visit" && !date) {
      setNotice("Please select your preferred visit date.");
      setError(true);
      return;
    }

    setBusy(kind);
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      setBusy(null);
      router.push("/login");
      return;
    }
    if (user.id === sellerId) {
      setNotice("You cannot request a visit or enquire about your own property.");
      setError(true);
      setBusy(null);
      return;
    }

    if (kind === "enquiry") {
      const { error: insertError } = await supabase.from("property_enquiries").insert({
        property_id: propertyId,
        buyer_id: user.id,
        seller_id: sellerId,
        message: message.trim(),
      });
      setBusy(null);
      if (insertError) {
        setNotice(insertError.message);
        setError(true);
      } else {
        setNotice("Your enquiry has been sent to the seller.");
        setMessage("I am interested in this property. Please share more details.");
        router.refresh();
      }
      return;
    }

    const preferredAt = new Date(`${date}T${time}:00`);
    if (Number.isNaN(preferredAt.getTime()) || preferredAt.getTime() <= Date.now()) {
      setNotice("Choose a future date and time for the visit.");
      setError(true);
      setBusy(null);
      return;
    }

    // Friendly pre-check; the database unique index also prevents simultaneous duplicate requests.
    const { data: existing, error: lookupError } = await supabase
      .from("site_visits")
      .select("id")
      .eq("property_id", propertyId)
      .eq("buyer_id", user.id)
      .in("status", ["pending", "accepted", "proposed"])
      .limit(1);
    if (lookupError) {
      setNotice(lookupError.message);
      setError(true);
      setBusy(null);
      return;
    }
    if (existing?.length) {
      setNotice("You already have an active visit request for this property. Check its status in My Dashboard.");
      setError(true);
      setBusy(null);
      return;
    }

    const { error: insertError } = await supabase.from("site_visits").insert({
      property_id: propertyId,
      buyer_id: user.id,
      seller_id: sellerId,
      preferred_at: preferredAt.toISOString(),
      message: message.trim(),
      status: "pending",
    });
    setBusy(null);
    if (insertError) {
      setNotice(insertError.code === "23505"
        ? "You already have an active visit request for this property. Check your dashboard."
        : insertError.message);
      setError(true);
    } else {
      setNotice("Site visit request sent. The appointment is pending until the seller confirms it.");
      router.refresh();
    }
  }

  return (
    <section id="contact-owner" className="mt-6 scroll-mt-24 space-y-4 border-t border-slate-100 pt-5">
      <h3 className="text-lg font-bold">Interested in this property?</h3>
      <label className="block text-sm font-semibold">
        Your message
        <textarea className="field mt-2 min-h-24" value={message} onChange={(e) => setMessage(e.target.value)} minLength={10} maxLength={3000} />
      </label>
      <button disabled={busy !== null} onClick={() => submit("enquiry")} className="btn btn-primary w-full">
        {busy === "enquiry" ? "Sending…" : "Send enquiry"}
      </button>

      <div className="rounded-xl bg-slate-50 p-4">
        <h4 className="font-bold">Request a site visit</h4>
        <p className="mt-1 text-sm text-slate-600">Choose a preferred date and time. The seller must confirm the appointment.</p>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="text-sm font-medium">Preferred date
            <input aria-label="Preferred visit date" className="field mt-1" type="date" min={localToday()} value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label className="text-sm font-medium">Preferred time
            <input aria-label="Preferred visit time" className="field mt-1" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </label>
        </div>
        <button disabled={busy !== null} onClick={() => submit("visit")} className="btn btn-outline mt-3 w-full">
          {busy === "visit" ? "Submitting…" : "Request site visit"}
        </button>
      </div>
      {notice && <p role="status" aria-live="polite" className={`text-sm ${error ? "text-red-700" : "text-emerald-700"}`}>{notice}</p>}
    </section>
  );
}
