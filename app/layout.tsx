import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SiteChrome from "@/components/SiteChrome";
import JsonLd, { localBusinessSchema, organizationSchema } from "@/components/JsonLd";
import { getPublicSiteSettings } from "@/lib/cms/public";
import { getPublishedRecord } from "@/lib/cms/public";
import { normalizeFooterNavigation, normalizeMainNavigation } from "@/lib/cms/navigation";
import { site } from "@/lib/content";
import "./globals.css";

const inter = localFont({
  src: "../public/assets/fonts/InterVariable.woff2",
  variable: "--font-inter",
  display: "swap",
  weight: "100 900",
});

export async function generateMetadata(): Promise<Metadata> {
  const [siteInfo, seoRecord] = await Promise.all([getPublicSiteSettings(), getPublishedRecord("seoSettings", "global")]);
  const seo = seoRecord?.data ?? {};
  const text = (value: unknown, fallback: string, limit = 300) => typeof value === "string" && value.trim() ? value.trim().slice(0, limit) : fallback;
  const imageValue = text(seo.openGraphImage, "/images/about/advising-session-1600.webp", 1000);
  const image = imageValue.startsWith("/") || /^https:\/\//i.test(imageValue) ? imageValue : "/images/about/advising-session-1600.webp";
  const title = text(seo.defaultTitle, siteInfo.seoTitle || `${siteInfo.shortName} | Study Abroad from Nepal`, 180);
  const description = text(seo.description, siteInfo.seoDescription || siteInfo.description, 320);
  const openGraphTitle = text(seo.openGraphTitle, "A considered start to your study abroad journey", 180);
  return {
    metadataBase: new URL(siteInfo.domain),
    title: { default: title, template: `%s | ${siteInfo.shortName}` },
    description,
    alternates: { canonical: "/" },
    openGraph: { type: "website", siteName: siteInfo.shortName, title: openGraphTitle, description, url: siteInfo.domain, images: [{ url: image, width: 1600, height: 1067, alt: "Two university students in Nepal reviewing study materials together in a library" }] },
    twitter: { card: "summary_large_image", title: siteInfo.shortName, description, images: [image] },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#034EA1" };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [siteInfo, mainRecord, footerRecord] = await Promise.all([
    getPublicSiteSettings(), getPublishedRecord("navigation", "main"), getPublishedRecord("navigation", "footer"),
  ]);
  const mainNavigation = normalizeMainNavigation(mainRecord?.data);
  const footerNavigation = normalizeFooterNavigation(footerRecord?.data);
  return <html lang="en" className={inter.variable}><body><JsonLd data={organizationSchema} /><JsonLd data={localBusinessSchema} /><SiteChrome header={<Header siteInfo={siteInfo} mainNavigation={mainNavigation} />} footer={<Footer siteInfo={siteInfo} footerNavigation={footerNavigation} />}>{children}</SiteChrome></body></html>;
}
