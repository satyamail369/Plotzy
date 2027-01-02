"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

function normalizeIndianMobile(value: string) {
  return value.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function signInWithGoogle() {
    setBusy(true);
    setMessage("");
    setIsError(false);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });

      if (error) throw error;
    } catch (err) {
      setIsError(true);
      setMessage(err instanceof Error ? err.message : "Unable to start Google sign-in.");
      setBusy(false);
    }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setIsError(false);

    try {
      const supabase = createClient();
      const normalizedEmail = email.trim().toLowerCase();

      if (mode === "register") {
        if (!privacyAccepted) {
          throw new Error("Please acknowledge the Privacy Policy before creating your account.");
        }
        const normalizedPhone = normalizeIndianMobile(phone);
        if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
          throw new Error("Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.");
        }

        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: {
              full_name: name.trim(),
              phone: normalizedPhone,
              role: "customer",
              privacy_notice_accepted_at: new Date().toISOString(),
            },
          },
        });

        if (error) {
          const msg = error.message.toLowerCase();
          if (
            msg.includes("already registered") ||
            msg.includes("already exists") ||
            msg.includes("user already")
          ) {
            throw new Error("You are already registered. Please log in instead.");
          }
          throw error;
        }

        // Supabase can return an empty identities array for an existing email.
        if (data.user && data.user.identities?.length === 0) {
          throw new Error("You are already registered. Please log in instead.");
        }

        if (data.session) {
          window.location.assign("/account");
          return;
        }

        setMessage(
          "Account created. Check your inbox (and spam folder), confirm your email, then return to login."
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

        if (error) {
          const errorMessage = error.message.toLowerCase();
          if (errorMessage.includes("invalid login credentials")) {
            throw new Error(
              "Supabase rejected this email/password combination. Check your email and password, confirm your email if required, and make sure this app uses the correct Supabase project."
            );
          }
          throw error;
        }

        window.location.assign("/account");
        return;
      }
    } catch (err) {
      setIsError(true);
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card mx-auto w-full max-w-md space-y-4 p-7">
      {mode === "login" && (
        <>
          <button
            type="button"
            onClick={signInWithGoogle}
            disabled={busy}
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
          >
            <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.05 13.22l7.98 6.19C12.16 13.72 17.56 9.5 24 9.5Z" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.94 46.98 31.82 46.98 24.55Z" />
              <path fill="#FBBC05" d="M10.03 28.59A14.4 14.4 0 0 1 9.25 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.58 10.78l7.45-6.19Z" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.45-4.88 2.3-8.18 2.3-6.44 0-11.84-4.22-13.97-10.09l-7.45 6.19C6.51 42.62 14.62 48 24 48Z" />
            </svg>
            Continue with Google
          </button>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />
            OR LOGIN WITH EMAIL
            <span className="h-px flex-1 bg-slate-200" />
          </div>
        </>
      )}

      {mode === "register" && (
        <>
          <label className="block text-sm font-semibold">
            Full name
            <input
              className="field mt-2"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
            />
          </label>
          <label className="block text-sm font-semibold">
            Contact number
            <input
              className="field mt-2"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              required
              maxLength={14}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/[^0-9+\s()-]/g, ""))}
              placeholder="10-digit mobile number"
              aria-describedby="phone-help"
            />
            <span id="phone-help" className="mt-1 block text-xs font-normal text-slate-500">
              Enter an Indian mobile number. This will be saved to your Dhathriva profile.
            </span>
          </label>
        </>
      )}

      <label className="block text-sm font-semibold">
        Email address
        <input
          className="field mt-2"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label className="block text-sm font-semibold">
        Password
        <input
          className="field mt-2"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          minLength={8}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      {mode === "register" && (
        <label className="flex items-start gap-2 text-xs font-normal leading-5 text-slate-600">
          <input
            type="checkbox"
            required
            checked={privacyAccepted}
            onChange={(e) => setPrivacyAccepted(e.target.checked)}
            className="mt-1 h-4 w-4 shrink-0 accent-emerald-700"
          />
          <span>
            I have read the <a className="font-semibold text-emerald-700 underline" href="/privacy-policy" target="_blank" rel="noreferrer">Privacy Policy</a> and acknowledge how Dhathriva handles my information. I also agree to the <a className="font-semibold text-emerald-700 underline" href="/terms" target="_blank" rel="noreferrer">Terms &amp; Conditions</a>.
          </span>
        </label>
      )}
      <button disabled={busy} className="btn btn-primary w-full disabled:opacity-60">
        {busy ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
      </button>
      {message && (
        <p
          role="status"
          className={`rounded-lg p-3 text-sm ${isError ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800"}`}
        >
          {message}
        </p>
      )}
    </form>
  );
}
