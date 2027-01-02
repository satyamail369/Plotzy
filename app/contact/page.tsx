"use client";

import { FormEvent, useState } from "react";
import { Mail, MessageSquare, MapPin, Send } from "lucide-react";

type SubmissionStatus = { type: "success" | "error"; message: string };

export default function ContactPage() {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<SubmissionStatus | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus(null);
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      phone: String(formData.get("phone") || ""),
      subject: String(formData.get("subject") || ""),
      message: String(formData.get("message") || ""),
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || "Unable to submit your message. Please try again.");
      form.reset();
      setStatus({ type: "success", message: "Thank you. Your message has been received successfully. Our team will get back to you if a response is required." });
    } catch (error) {
      setStatus({ type: "error", message: error instanceof Error ? error.message : "Unable to submit your message. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container min-h-[65vh] py-12 md:py-16">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">We are here to help</p>
        <h1 className="mt-3 text-4xl font-extrabold text-[#10243a]">Contact Dhathriva</h1>
        <p className="mt-4 max-w-2xl leading-7 text-slate-600">Have a question about a property, listing or your account? Send us a message using the form and our team can follow up.</p>
        <div className="mt-10 grid gap-8 md:grid-cols-[.8fr_1.2fr]">
          <aside className="rounded-2xl bg-[#10243a] p-7 text-white">
            <h2 className="text-xl font-bold">Get in touch</h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">Use the contact form to send your enquiry. Please include the property location or listing details when relevant.</p>
            <div className="mt-8 space-y-5 text-sm">
              <div className="flex gap-3"><MessageSquare className="shrink-0 text-emerald-300" /><span>Property enquiries and listing support</span></div>
              <div className="flex gap-3"><Mail className="shrink-0 text-emerald-300" /><span>Submit a message through the form</span></div>
              <div className="flex gap-3"><MapPin className="shrink-0 text-emerald-300" /><span>Serving property seekers and owners across India</span></div>
            </div>
          </aside>
          <form onSubmit={submit} className="card space-y-4 p-6 md:p-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700">Full name *<input name="name" required maxLength={100} className="field mt-2" placeholder="Your name" /></label>
              <label className="text-sm font-semibold text-slate-700">Email address *<input name="email" type="email" required maxLength={254} className="field mt-2" placeholder="you@example.com" /></label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700">Phone number<input name="phone" type="tel" maxLength={20} className="field mt-2" placeholder="Optional" /></label>
              <label className="text-sm font-semibold text-slate-700">Subject *<input name="subject" required maxLength={150} className="field mt-2" placeholder="How can we help?" /></label>
            </div>
            <label className="block text-sm font-semibold text-slate-700">Message *<textarea name="message" required minLength={10} maxLength={5000} rows={5} className="field mt-2" placeholder="Write your message here..." /></label>
            {status && <p role="status" className={`rounded-lg p-3 text-sm ${status.type === "success" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{status.message}</p>}
            <button disabled={busy} className="btn btn-primary w-full sm:w-auto" type="submit">{busy ? "Submitting..." : "Send message"}<Send size={16} className="ml-2" /></button>
            <p className="text-xs text-slate-500">Your message is submitted to Dhathriva for follow-up. Do not include passwords or sensitive personal information.</p>
          </form>
        </div>
      </div>
    </main>
  );
}
