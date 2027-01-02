"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

const STORAGE_PREFIX = "dhathriva:session:";
const WARNING_MS = 2 * 60 * 1000;
const CHECK_INTERVAL_MS = 1000;
const ACTIVITY_WRITE_THROTTLE_MS = 5000;

type SessionPolicy = {
  inactivityMs: number;
  absoluteMs: number;
  label: string;
};

function policyForRole(role: string | null): SessionPolicy {
  if (role === "admin") {
    return {
      inactivityMs: 15 * 60 * 1000,
      absoluteMs: 8 * 60 * 60 * 1000,
      label: "Administrator",
    };
  }

  if (role === "owner" || role === "agent" || role === "seller") {
    return {
      inactivityMs: 30 * 60 * 1000,
      absoluteMs: 7 * 24 * 60 * 60 * 1000,
      label: "Seller",
    };
  }

  if (role === "customer") {
    return {
      inactivityMs: 7 * 24 * 60 * 60 * 1000,
      absoluteMs: 30 * 24 * 60 * 60 * 1000,
      label: "Buyer",
    };
  }

  // Unknown roles fail closed with the stricter administrator timeout.
  return {
    inactivityMs: 15 * 60 * 1000,
    absoluteMs: 8 * 60 * 60 * 1000,
    label: "Unverified account",
  };
}

function storageKeys(userId: string) {
  const base = `${STORAGE_PREFIX}${userId}`;
  return { lastActivity: `${base}:last-activity`, startedAt: `${base}:started-at` };
}

function readTimestamp(key: string): number | null {
  const value = Number(window.localStorage.getItem(key));
  return Number.isFinite(value) && value > 0 ? value : null;
}

function ensureSessionTimestamps(userId: string) {
  const keys = storageKeys(userId);
  const now = Date.now();

  if (!readTimestamp(keys.startedAt)) {
    window.localStorage.setItem(keys.startedAt, String(now));
  }
  if (!readTimestamp(keys.lastActivity)) {
    window.localStorage.setItem(keys.lastActivity, String(now));
  }

  return keys;
}

export function SessionTimeout() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [remainingMs, setRemainingMs] = useState<number | null>(null);
  const [warningOpen, setWarningOpen] = useState(false);
  const [canExtend, setCanExtend] = useState(true);
  const lastWriteAt = useRef(0);
  const signingOut = useRef(false);

  const recordActivity = useCallback(() => {
    if (!user || signingOut.current) return;

    const now = Date.now();
    if (now - lastWriteAt.current < ACTIVITY_WRITE_THROTTLE_MS) return;
    lastWriteAt.current = now;

    const keys = ensureSessionTimestamps(user.id);
    window.localStorage.setItem(keys.lastActivity, String(now));
  }, [user]);

  const signOutForTimeout = useCallback(async () => {
    if (signingOut.current) return;
    signingOut.current = true;

    try {
      const supabase = createClient();
      await supabase.auth.signOut({ scope: "local" });
    } finally {
      if (user) {
        const keys = storageKeys(user.id);
        window.localStorage.removeItem(keys.lastActivity);
        window.localStorage.removeItem(keys.startedAt);
      }
      window.location.assign("/login?reason=session-expired");
    }
  }, [user]);

  useEffect(() => {
    const supabase = createClient();
    let mounted = true;

    const resolveUser = async (currentUser: User | null) => {
      if (!mounted) return;

      setUser(currentUser);
      setRole(null);
      setWarningOpen(false);
      setRemainingMs(null);
      signingOut.current = false;
      lastWriteAt.current = 0;

      if (!currentUser) return;

      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", currentUser.id)
          .maybeSingle();

        if (!mounted) return;
        setRole(error ? "unknown" : (data?.role ?? "unknown"));
        ensureSessionTimestamps(currentUser.id);
      } catch {
        if (!mounted) return;
        setRole("unknown");
        ensureSessionTimestamps(currentUser.id);
      }
    };

    void supabase.auth.getUser().then(({ data, error }) => {
      if (mounted) void resolveUser(error ? null : data.user);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      if (event === "SIGNED_IN" && session?.user) {
        const keys = storageKeys(session.user.id);
        const now = Date.now();
        window.localStorage.setItem(keys.startedAt, String(now));
        window.localStorage.setItem(keys.lastActivity, String(now));
      }

      if (event === "SIGNED_OUT") {
        setUser(null);
        setRole(null);
        setWarningOpen(false);
        setRemainingMs(null);
        signingOut.current = false;
        return;
      }

      Promise.resolve().then(() => resolveUser(session?.user ?? null));
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user || role === null) return;

    const policy = policyForRole(role);
    const keys = ensureSessionTimestamps(user.id);

    const updateRemaining = () => {
      const startedAt = readTimestamp(keys.startedAt) ?? Date.now();
      const lastActivity = readTimestamp(keys.lastActivity) ?? startedAt;
      const absoluteExpiry = startedAt + policy.absoluteMs;
      const inactivityExpiry = lastActivity + policy.inactivityMs;
      const remaining = Math.max(0, Math.min(absoluteExpiry, inactivityExpiry) - Date.now());

      setRemainingMs(remaining);
      setCanExtend(absoluteExpiry > inactivityExpiry && absoluteExpiry > Date.now());
      setWarningOpen(remaining > 0 && remaining <= WARNING_MS);

      if (remaining <= 0) void signOutForTimeout();
    };

    const activityEvents: Array<keyof WindowEventMap> = [
      "pointerdown",
      "keydown",
      "scroll",
      "touchstart",
      "click",
    ];

    activityEvents.forEach((eventName) =>
      window.addEventListener(eventName, recordActivity, { passive: true })
    );

    const handleStorage = (event: StorageEvent) => {
      if (event.key === keys.lastActivity || event.key === keys.startedAt) {
        updateRemaining();
      }
    };

    window.addEventListener("storage", handleStorage);
    updateRemaining();

    const interval = window.setInterval(updateRemaining, CHECK_INTERVAL_MS);

    return () => {
      activityEvents.forEach((eventName) =>
        window.removeEventListener(eventName, recordActivity)
      );
      window.removeEventListener("storage", handleStorage);
      window.clearInterval(interval);
    };
  }, [user, role, recordActivity, signOutForTimeout]);

  const stayLoggedIn = () => {
    if (remainingMs === null || remainingMs <= 0) return;
    recordActivity();
    setWarningOpen(false);
  };

  if (!warningOpen || remainingMs === null || !user) return null;

  const minutes = Math.floor(remainingMs / 60000);
  const seconds = Math.floor((remainingMs % 60000) / 1000);
  const countdown = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4"
      role="presentation"
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="session-timeout-title"
        aria-describedby="session-timeout-description"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path strokeLinecap="round" d="M12 7v5l3 2" />
          </svg>
        </div>
        <h2 id="session-timeout-title" className="text-center text-xl font-bold text-slate-900">
          Your session is about to expire
        </h2>
        <p id="session-timeout-description" className="mt-2 text-center text-sm leading-6 text-slate-600">
          For your security, Dhathriva will sign you out soon because of inactivity or the maximum session duration.
        </p>
        <p className="mt-4 text-center text-3xl font-bold tabular-nums text-blue-700" aria-live="off">
          {countdown}
        </p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => void signOutForTimeout()}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Log out now
          </button>
          {canExtend && (
            <button
              type="button"
              onClick={stayLoggedIn}
              className="w-full rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Stay logged in
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
