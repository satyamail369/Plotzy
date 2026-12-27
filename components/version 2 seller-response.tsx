"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

type Props = { id: string; kind: "enquiry" | "visit"; status: string };

console.log("SELLER RESPONSE FUNCTION STARTED");
alert("Seller response function called");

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
      setNotice("The enquiry or visit request ID is missing. Refresh the dashboard and try again.");
      return;
    }

    if (kind === "visit" && next === "proposed") {
      if (!proposedAt || new Date(proposedAt).getTime() <= Date.now()) {
        setNotice("Choose a future date and time to propose to the buyer.");
        return;
      }
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();


console.log("Enquiry ID:", id);

alert(id);
console.log("Logged-in user ID:", data.user?.id);
console.log("Auth error:", authError);
console.log("Expected seller ID:", "7e1cb76d-c146-4246-88b9-8ad7e5e2d863");

      if (authError || !user) {
        setNotice("Your session has expired. Please log in again.");
        return;
      }


      const table = kind === "enquiry" ? "property_enquiries" : "site_visits";
      const payload =
        kind === "enquiry"
          ? {
              status: next,
              seller_response: note.trim() || null,
              responded_at: new Date().toISOString(),
            }
          : {
              status: next,
              seller_note: note.trim() || null,
              ...(next === "proposed"
                ? { proposed_at: new Date(proposedAt).toISOString() }
                : {}),
            };

      // Match both the request ID and the authenticated seller. This prevents
      // accidentally updating another user's enquiry or visit request.
      const { data, error } = await supabase
        .from(table)
        .update(payload)
        .eq("id", id)
        .eq("seller_id", user.id)
        .select("id")
        .maybeSingle();

      if (error) {
        setNotice(
          error.code === "42501"
            ? "Permission denied. Check the seller UPDATE policy for this table in Supabase."
            : error.message
        );
        return;
      }

      if (!data) {
        setNotice(
          "Enquiry not found for this seller. Check that this ID belongs to your property and that the seller_id matches your logged-in user ID."
        );
        return;
      }

      setNotice(
        kind === "visit" && next === "proposed"
          ? "Alternative visit time sent to the buyer."
          : "Your response has been saved."
      );
      setNote("");
      router.refresh();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Something went wrong while saving your response.");
    } finally {
      setBusy(false);
    }
  }

  if (kind === "visit" && ["rejected", "cancelled"].includes(status)) {
    return <p className="mt-2 text-sm text-slate-500">This visit request is {status}.</p>;
  }

  if (kind === "visit" && status === "accepted") {
    return (
      <p className="mt-2 text-sm font-semibold text-emerald-700">
        Visit accepted. The buyer can see the confirmation in their dashboard.
      </p>
    );
  }

  if (kind === "visit" && status === "proposed") {
    return (
      <p className="mt-2 text-sm text-blue-700">
        Your alternative time has been sent. Waiting for the buyer to accept it.
      </p>
    );
  }

  return (
    <div className="mt-3 space-y-2">
      <label className="block text-sm font-medium">
        Message to buyer (optional)
        <textarea
          className="field mt-1 min-h-16"
          placeholder="Add details or instructions for the buyer"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={1000}
        />
      </label>

      <div className="flex flex-wrap gap-2">
        {kind === "enquiry" ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => update("responded")}
            className="btn btn-primary"
          >
            {busy ? "Saving…" : "Send response"}
          </button>
        ) : (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => update("accepted")}
              className="btn btn-primary"
            >
              {busy ? "Saving…" : "Accept visit"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => update("rejected")}
              className="btn btn-outline"
            >
              Reject
            </button>
          </>
        )}
      </div>

      {kind === "visit" && (
        <div className="rounded-lg border border-slate-200 p-3">
          <label className="block text-sm font-medium">
            Suggest another date and time
            <input
              className="field mt-1"
              type="datetime-local"
              min={localDateTime(new Date().toISOString())}
              value={proposedAt}
              onChange={(event) => setProposedAt(event.target.value)}
            />
          </label>
          <button
            type="button"
            disabled={busy}
            onClick={() => update("proposed")}
            className="btn btn-outline mt-2"
          >
            Send alternative time
          </button>
        </div>
      )}

      {notice && <p role="status" className="text-sm text-slate-600">{notice}</p>}
    </div>
  );
}
