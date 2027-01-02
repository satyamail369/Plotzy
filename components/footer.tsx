import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-20 bg-[#10243a] py-12 text-slate-300">
      <div className="container grid gap-8 md:grid-cols-4">
        <div>
          <Image
            src="/images/dhathriva-logo.png"
            alt="Dhathriva — Where Dreams Find Land"
            width={1774}
            height={887}
            className="h-[86px] w-[172px] object-contain object-left"
          />
          <p className="mt-3 max-w-sm text-sm leading-6">A practical marketplace to discover, compare and list residential, commercial and agricultural properties.</p>
        </div>
        <div>
          <h3 className="font-bold text-white">Explore</h3>
          <div className="mt-3 grid gap-2 text-sm">
            <Link href="/properties?listing_type=sale">Buy property</Link>
            <Link href="/properties?listing_type=rent">Rent property</Link>
            <Link href="/sell">List your property</Link>
            <Link href="/calculators">Property calculators</Link>
          </div>
        </div>
        <div>
          <h3 className="font-bold text-white">Account &amp; support</h3>
          <div className="mt-3 grid gap-2 text-sm">
            <Link href="/login">Login</Link>
            <Link href="/register">Create account</Link>
            <Link href="/about">About us</Link>
            <Link href="/contact">Contact</Link>
          </div>
        </div>
        <div>
          <h3 className="font-bold text-white">Legal</h3>
          <div className="mt-3 grid gap-2 text-sm">
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/terms">Terms &amp; Conditions</Link>
            <Link href="/disclaimer">Disclaimer</Link>
          </div>
        </div>
      </div>
      <div className="container mt-9 border-t border-white/10 pt-5 text-xs text-slate-400">© {new Date().getFullYear()} Dhathriva. Property information is provided by listing owners and agents.</div>
    </footer>
  );
}
