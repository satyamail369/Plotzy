"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

type Message = {
  id: string;
  enquiry_id: string;
  sender_id: string;
  message: string;
  created_at: string;
};

type Props = {
  enquiryId: string;
  currentUserId: string;
};

export function EnquiryChat({ enquiryId, currentUserId }: Props) {
  const supabase = useMemo(() => createClient(), []);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const loadMessages = useCallback(async () => {
    const { data, error: loadError } = await supabase
      .from("enquiry_messages")
      .select("id,enquiry_id,sender_id,message,created_at")
      .eq("enquiry_id", enquiryId)
      .order("created_at", { ascending: true });

    if (loadError) {
      setError(`Could not load messages: ${loadError.message}`);
    } else {
      setMessages((data ?? []) as Message[]);
      setError("");
    }
    setLoading(false);
  }, [enquiryId, supabase]);

  useEffect(() => {
    void loadMessages();
    const timer = window.setInterval(() => void loadMessages(), 5000);
    return () => window.clearInterval(timer);
  }, [loadMessages]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || sending) return;

    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/enquiry-messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enquiryId, message }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Message could not be sent.");

      setDraft("");
      await loadMessages();
      if (!result.emailSent) {
        setError("Your message was saved, but the email notification was not sent. Check your Resend configuration.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="mt-5 rounded-xl border border-slate-200 bg-white p-4" aria-label="Enquiry conversation">
      <h3 className="text-base font-bold text-slate-900">Buyer–seller conversation</h3>
      <div className="mt-3 max-h-80 space-y-3 overflow-y-auto rounded-lg bg-slate-50 p-3" aria-live="polite">
        {loading ? (
          <p className="text-sm text-slate-500">Loading conversation…</p>
        ) : messages.length === 0 ? (
          <p className="text-sm text-slate-500">No replies yet. Send a message to start the conversation.</p>
        ) : messages.map((item) => {
          const mine = item.sender_id === currentUserId;
          return (
            <div key={item.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[88%] rounded-xl px-3 py-2 ${mine ? "bg-emerald-700 text-white" : "border border-slate-200 bg-white text-slate-900"}`}>
                <p className="whitespace-pre-wrap break-words text-sm">{item.message}</p>
                <p className={`mt-1 text-[11px] ${mine ? "text-emerald-100" : "text-slate-500"}`}>
                  {mine ? "You" : "Other participant"} · {new Date(item.created_at).toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={sendMessage} className="mt-3 space-y-2">
        <label className="sr-only" htmlFor={`message-${enquiryId}`}>Your message</label>
        <textarea
          id={`message-${enquiryId}`}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          rows={3}
          maxLength={5000}
          placeholder="Write a message to the buyer or seller…"
          className="field w-full"
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-slate-500">{draft.length}/5000 characters</span>
          <button type="submit" disabled={!draft.trim() || sending} className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-50">
            {sending ? "Sending…" : "Send message"}
          </button>
        </div>
      </form>
      {error && <p role="status" className="mt-2 text-sm text-amber-700">{error}</p>}
    </section>
  );
}
