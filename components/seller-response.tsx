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
    if (!id) {
      setNotice("Missing request ID. Refresh the dashboard.");
      return;
    }
    if (kind === "visit" && next === "proposed" && (!proposedAt || new Date(proposedAt).getTime() <= Date.now())) {
      setNotice("Choose a future date and time to propose to the buyer.");
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const { data: userData, error: authError } = await supabase.auth.getUser();
      const user = userData.user;
      if (authError || !user) {
        setNotice(`Login check failed: ${authError?.message ?? "No authenticated user in browser session."}`);
        return;
      }

      const table = kind === "enquiry" ? "property_enquiries" : "site_visits";
      const { data: existing, error: readError } = await supabase
        .from(table)
        .select("id,seller_id,status")
        .eq("id", id)
        .maybeSingle();

      if (readError) {
        setNotice(`READ CHECK FAILED: ${readError.message} (code ${readError.code ?? "unknown"}). Browser user: ${user.id}; request: ${id}`);
        return;
      }
      if (!existing) {
        setNotice(`BROWSER SESSION CANNOT FIND THIS ROW. Table: ${table}; request ID passed to button: ${id}; logged-in browser user: ${user.id}. Check the dashboard's ID prop and browser login session.`);
        return;
      }
      if (existing.seller_id !== user.id) {
        setNotice(`SELLER ID MISMATCH. Row seller_id: ${existing.seller_id}; logged-in browser user: ${user.id}; request ID: ${id}. Sign in with the seller account shown in the row.`);
        return;
      }

      const payload = kind === "enquiry"
        ? { status: next, seller_response: note.trim() || null, responded_at: new Date().toISOString() }
        : { status: next, seller_note: note.trim() || null, ...(next === "proposed" ? { proposed_at: new Date(proposedAt).toISOString() } : {}) };

      const { data: updated, error: updateError } = await supabase
        .from(table)
        .update(payload)
        .eq("id", id)
        .select("id,status")
        .maybeSingle();

      if (updateError) {
        setNotice(`UPDATE FAILED: ${updateError.message} (code ${updateError.code ?? "unknown"}). Request: ${id}; seller: ${user.id}.`);
        return;
      }
      if (!updated) {
        setNotice(`ROW WAS READ BUT UPDATE RETURNED NO ROW. Request: ${id}; seller: ${user.id}; current status: ${existing.status}. Check UPDATE RLS policy and table grants.`);
        return;
      }

      setNotice(kind === "visit" && next === "proposed" ? "Alternative visit time sent to the buyer." : "Your response has been saved.");
      setNote("");
      setProposedAt("");
      router.refresh();
    } catch (err) {
      setNotice(err instanceof Error ? `Unexpected error: ${err.message}` : "Unexpected error while saving.");
    } finally {
      setBusy(false);
    }
  }

  if (kind === "visit" && ["rejected", "cancelled"].includes(status)) return <p className="mt-2 text-sm text-slate-500">This visit request is {status}.</p>;
  if (kind === "visit" && status === "accepted") return <p className="mt-2 text-sm font-semibold text-emerald-700">Visit accepted. The buyer can see the confirmation in their dashboard.</p>;
  if (kind === "visit" && status === "proposed") return <p className="mt-2 text-sm text-blue-700">Your alternative time has been sent. Waiting for the buyer to accept it.</p>;

  return (
    <div className="mt-3 space-y-2">
      <label className="block text-sm font-medium">
        Message to buyer (optional)
        <textarea className="field mt-1 min-h-16" placeholder="Add details or instructions for the buyer" value={note} onChange={(event) => setNote(event.target.value)} maxLength={1000} />
      </label>
      <div className="flex flex-wrap gap-2">
        {kind === "enquiry" ? (
          <button type="button" disabled={busy} onClick={() => update("responded")} className="btn btn-primary">{busy ? "Saving…" : "Send response"}</button>
        ) : (
          <>
            <button type="button" disabled={busy} onClick={() => update("accepted")} className="btn btn-primary">{busy ? "Saving…" : "Accept visit"}</button>
            <button type="button" disabled={busy} onClick={() => update("rejected")} className="btn btn-outline">Reject</button>
          </>
        )}
      </div>
      {kind === "visit" && <div className="rounded-lg border border-slate-200 p-3"><label className="block text-sm font-medium">Suggest another date and time<input className="field mt-1" type="datetime-local" min={localDateTime(new Date().toISOString())} value={proposedAt} onChange={(event) => setProposedAt(event.target.value)} /></label><button type="button" disabled={busy} onClick={() => update("proposed")} className="btn btn-outline mt-2">Send alternative time</button></div>}
      {notice && <p role="status" className="break-words rounded-md bg-amber-50 p-3 text-sm text-slate-800">{notice}</p>}
    </div>
  );
}
