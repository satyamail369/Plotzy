import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { SessionTimeout } from "@/components/session-timeout";
import { Analytics } from '@vercel/analytics/next';
export const metadata: Metadata = {
  title: "Dhathriva - Find Your Perfect Property",
  description:
    "Buy, sell and rent residential, commercial and agricultural properties across Andhra Pradesh and Telangana. Dhathriva — Where Dreams Find Land.",
  icons: { icon: "/images/dhathriva-logo.png" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <SessionTimeout />
        {children}
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
