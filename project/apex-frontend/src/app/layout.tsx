import type { Metadata } from "next";
import { Space_Grotesk, Manrope } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { SitePreferences } from "@/components/SitePreferences";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "700"],
});

const body = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "APEX — Premium Automotive Lifestyle",
  description:
    "Motorsport watches, carbon fiber, racing equipment, and limited-edition automotive objects.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} scroll-smooth`}>
      <body className="min-h-screen bg-[var(--bg)] text-[var(--text-primary)] antialiased">
        <SitePreferences />
        <Nav />
        <main className="pt-24">{children}</main>
      </body>
    </html>
  );
}