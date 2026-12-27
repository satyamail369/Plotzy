import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Analytics } from '@vercel/analytics/next';
export const metadata: Metadata = {
  title: "Estorix - Find Your Perfect Property",
  description:
    "Buy, sell and rent residential, commercial and agricultural properties across Andhra Pradesh and Telangana.",
};export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
