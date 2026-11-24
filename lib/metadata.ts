import type { Metadata } from "next";
import { site } from "@/lib/content";
import { imageUrl } from "@/lib/images";

export function pageMetadata(title: string, description: string, path: string, image = "/images/destinations/usa/new-york-city-skyline.webp"): Metadata {
  const socialImage = imageUrl(image, 1200);
  return {
    title,
    description,
    alternates: { canonical: `${site.domain}${path}` },
    openGraph: { type: "website", title, description, url: `${site.domain}${path}`, siteName: site.shortName, images: [{ url: socialImage, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [socialImage] },
    robots: { index: true, follow: true },
  };
}

export function breadcrumbSchema(items: { name: string; item: string }[]) {
  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: item.item })) };
}
