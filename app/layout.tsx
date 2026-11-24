import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import JsonLd, { organizationSchema } from "@/components/JsonLd";
import { site } from "@/lib/content";
import "./globals.css";

const inter = localFont({
  src: "../public/assets/fonts/InterVariable.woff2",
  variable: "--font-inter",
  display: "swap",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.domain),
  title: { default: "Desire Educational Consultancy | Study Abroad from Nepal", template: "%s | Desire Educational Consultancy" },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: site.shortName, title: "A considered start to your study abroad journey", description: site.description, url: site.domain, images: [{ url: "/images/destinations/usa/new-york-city-skyline-1600.webp", width: 1600, height: 846, alt: "The Statue of Liberty and New York City skyline across the water" }] },
  twitter: { card: "summary_large_image", title: "Desire Educational Consultancy", description: site.description, images: ["/images/destinations/usa/new-york-city-skyline-1600.webp"] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f8fafc" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={inter.variable}><body><JsonLd data={organizationSchema} /><Header /><main>{children}</main><Footer /></body></html>;
}
