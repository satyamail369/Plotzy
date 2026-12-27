import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Analytics } from '@vercel/analytics/next';
export const metadata: Metadata = { title: "Plotzy | Find your place", description: "Buy, rent and list homes, plots and commercial properties across Andhra Pradesh and Telangana." };
export default function RootLayout({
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
