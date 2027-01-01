"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Menu,
  PlusCircle,
  UserCircle,
  LogOut,
  X,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

const links = [
  { label: "Buy", href: "/properties?listing_type=sale" },
  { label: "Rent", href: "/properties?listing_type=rent" },
  { label: "Sell", href: "/sell" },
  { label: "Commercial", href: "/properties?category=commercial" },
  { label: "Plots & Land", href: "/properties?category=agricultural" },
  { label: "Compare", href: "/compare" },
  { label: "Calculators", href: "/calculators" },
];

export function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let mounted = true;

    const loadRole = async (currentUser: User | null) => {
      if (!currentUser) {
        if (mounted) setRole(null);
        return;
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", currentUser.id)
        .maybeSingle();

      if (mounted) setRole(error ? null : (profile?.role ?? null));
    };

    const loadUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!mounted) return;
      const currentUser = error ? null : data.user;
      setUser(currentUser);
      await loadRole(currentUser);
      if (mounted) setCheckingSession(false);
    };

    void loadUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!mounted) return;
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        setRole(null);
        setCheckingSession(false);
        Promise.resolve().then(() => loadRole(currentUser));
        router.refresh();
      }
    );

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [router]);

  async function handleLogout() {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      window.alert(`Logout failed: ${error.message}`);
      return;
    }
    setUser(null);
    setRole(null);
    setMenuOpen(false);
    setAccountOpen(false);
    window.location.assign("/logged-out");
  }

  const displayName =
    user?.user_metadata?.full_name?.trim() ||
    user?.email?.split("@")[0] ||
    "My Account";

  return (
    <header className="sticky top-0 z-40 border-b border-blue-100 bg-white/95 backdrop-blur">
      <div className="container flex h-[72px] items-center justify-between gap-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-xl font-extrabold tracking-tight text-[#102b50]"
          onClick={() => setMenuOpen(false)}
          aria-label="Estorix home"
        >
          <span className="rounded-xl bg-blue-700 p-2 text-white">
            <Building2 size={22} />
          </span>
          <span>
            Estorix
            <span className="block text-[9px] font-semibold tracking-wide text-slate-500">
              FIND YOUR PERFECT PROPERTY
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-4 text-[13px] font-bold text-slate-700 xl:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-blue-700">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {!checkingSession && !user && (
            <Link
              href="/login"
              className="hidden rounded-lg px-3 py-2 text-sm font-bold text-slate-700 hover:bg-blue-50 sm:inline-flex"
            >
              Login
            </Link>
          )}

          {!checkingSession && user && (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAccountOpen((open) => !open)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700"
                aria-expanded={accountOpen}
              >
                <UserCircle size={18} />
                <span className="max-w-[120px] truncate">{displayName}</span>
              </button>

              {accountOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  {[
                    ["My Profile", "/account"],
                    ["My Properties", "/my-properties"],
                    ["Buyer / Seller Dashboard", "/dashboard"],
                    ["Saved Properties", "/saved"],
                  ].map(([label, href]) => (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setAccountOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-blue-50"
                    >
                      {label}
                    </Link>
                  ))}
                  {role === "admin" && (
                    <>
                      <Link href="/admin/properties" onClick={() => setAccountOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-blue-50">Admin approvals</Link>
                      <Link href="/admin/properties/locations" onClick={() => setAccountOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-blue-50">Property map locations</Link>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          )}

          <Link href="/sell" className="hidden items-center rounded-lg bg-blue-700 px-4 py-3 text-sm font-bold text-white hover:bg-blue-800 sm:inline-flex">
            <PlusCircle size={17} className="mr-2" />
            Post Property
          </Link>

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-lg border border-slate-200 p-2 text-slate-700 xl:hidden"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="absolute right-0 top-full z-50 w-72 max-w-[calc(100vw-1rem)] border-t border-slate-100 bg-white shadow-xl xl:hidden">
          <nav className="grid justify-items-stretch gap-1 py-3 pl-3 pr-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="w-full rounded-lg px-3 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-800"
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link href="/account" onClick={() => setMenuOpen(false)} className="w-full rounded-lg px-3 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-blue-50">My Profile</Link>
                <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="w-full rounded-lg px-3 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-blue-50">My Dashboard</Link>
                <Link href="/my-properties" onClick={() => setMenuOpen(false)} className="w-full rounded-lg px-3 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-blue-50">My Properties</Link>
                <Link href="/saved" onClick={() => setMenuOpen(false)} className="w-full rounded-lg px-3 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-blue-50">Saved Properties</Link>
                {role === "admin" && <>
                  <Link href="/admin/properties" onClick={() => setMenuOpen(false)} className="w-full rounded-lg px-3 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-blue-50">Admin approvals</Link>
                  <Link href="/admin/properties/locations" onClick={() => setMenuOpen(false)} className="w-full rounded-lg px-3 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-blue-50">Property map locations</Link>
                </>}
                <button type="button" onClick={handleLogout} className="w-full px-3 py-3 text-left text-sm font-semibold text-red-600">Logout</button>
              </>
            ) : (
              <Link href="/login" onClick={() => setMenuOpen(false)} className="w-full rounded-lg px-3 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-blue-50">
                Login / Register
              </Link>
            )}
            <Link href="/sell" onClick={() => setMenuOpen(false)} className="mt-2 inline-flex w-full items-center justify-center rounded-lg bg-blue-700 px-4 py-3 text-sm font-bold text-white">
              Post Property
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
