"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function VisitBuyerActions({ id, status, proposedAt }: { id: string; status: string; proposedAt: string | null }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const router = useRouter();

  async function acceptProposal() {
    if (!proposedAt) return;
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.from("site_visits").update({
      preferred_at: proposedAt,
      proposed_at: null,
      status: "accepted",
    }).eq("id", id);
    setBusy(false);
    if (error) setNotice(error.message);
    else {
      setNotice("Alternative visit time accepted and confirmed.");
      router.refresh();
    }
  }

  async function cancel() {
    if (!window.confirm("Cancel this site visit request?")) return;
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.from("site_visits").update({ status: "cancelled" }).eq("id", id);
    setBusy(false);
    if (error) setNotice(error.message);
    else {
      setNotice("Your visit request has been cancelled.");
      router.refresh();
    }
  }

  return (
    <div className="mt-2">
      {status === "proposed" && <div className="mb-2 rounded-lg bg-blue-50 p-3">
        <p className="text-sm font-semibold text-blue-800">The seller suggested a different visit time.</p>
        <button disabled={busy || !proposedAt} onClick={acceptProposal} className="btn btn-primary mt-2">{busy ? "Confirming…" : "Accept proposed time"}</button>
      </div>}
      {["pending", "accepted", "proposed"].includes(status) && (
        <button disabled={busy} onClick={cancel} className="text-sm font-semibold text-red-700 underline">{busy ? "Cancelling…" : "Cancel request"}</button>
      )}
      {notice && <p role="status" className="mt-1 text-sm text-slate-600">{notice}</p>}
    </div>
  );
}
