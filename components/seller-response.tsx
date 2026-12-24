"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

type Props = { id: string; kind: "enquiry" | "visit"; status: string };

function localDateTime(value: string) {
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

export function SellerResponse({ id, kind, status }: Props) {
  const [note, setNote] = useState("");
  const [proposedAt, setProposedAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const router = useRouter();

  async function update(next: string) {
    setNotice("");
    if (kind === "visit" && next === "proposed") {
      if (!proposedAt || new Date(proposedAt).getTime() <= Date.now()) {
        setNotice("Choose a future date and time to propose to the buyer.");
        return;
      }
    }
    setBusy(true);
    const supabase = createClient();
    const table = kind === "enquiry" ? "property_enquiries" : "site_visits";
    const payload = kind === "enquiry"
      ? { status: next, seller_response: note.trim() || null, responded_at: new Date().toISOString() }
      : {
          status: next,
          seller_note: note.trim() || null,
          ...(next === "proposed" ? { proposed_at: new Date(proposedAt).toISOString() } : {}),
        };
    const { error } = await supabase.from(table).update(payload).eq("id", id);
    setBusy(false);
    if (error) setNotice(error.message);
    else {
      setNotice(kind === "visit" && next === "proposed" ? "Alternative visit time sent to the buyer." : "Your response has been saved.");
      router.refresh();
    }
  }

  if (kind === "visit" && ["rejected", "cancelled"].includes(status)) {
    return <p className="mt-2 text-sm text-slate-500">This visit request is {status}.</p>;
  }
  if (kind === "visit" && status === "accepted") {
    return <p className="mt-2 text-sm font-semibold text-emerald-700">Visit accepted. The buyer can see the confirmation in their dashboard.</p>;
  }
  if (kind === "visit" && status === "proposed") {
    return <p className="mt-2 text-sm text-blue-700">Your alternative time has been sent. Waiting for the buyer to accept it.</p>;
  }

  return (
    <div className="mt-3 space-y-2">
      <label className="block text-sm font-medium">Message to buyer (optional)
        <textarea className="field mt-1 min-h-16" placeholder="Add details or instructions for the buyer" value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} />
      </label>
      <div className="flex flex-wrap gap-2">
        {kind === "enquiry" ? (
          <button disabled={busy} onClick={() => update("responded")} className="btn btn-primary">{busy ? "Saving…" : "Mark responded"}</button>
        ) : (
          <>
            <button disabled={busy} onClick={() => update("accepted")} className="btn btn-primary">Accept visit</button>
            <button disabled={busy} onClick={() => update("rejected")} className="btn btn-outline">Reject</button>
          </>
        )}
      </div>
      {kind === "visit" && (
        <div className="rounded-lg border border-slate-200 p-3">
          <label className="block text-sm font-medium">Suggest another date and time
            <input className="field mt-1" type="datetime-local" min={localDateTime(new Date().toISOString())} value={proposedAt} onChange={(e) => setProposedAt(e.target.value)} />
          </label>
          <button disabled={busy} onClick={() => update("proposed")} className="btn btn-outline mt-2">Send alternative time</button>
        </div>
      )}
      {notice && <p role="status" className="text-sm text-slate-600">{notice}</p>}
    </div>
  );
}
