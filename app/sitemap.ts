import type { MetadataRoute } from "next";
import { countries, posts, services, site } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const fixed = ["", "/about", "/services", "/study-abroad", "/universities", "/interview-preparation", "/blog", "/contact", "/privacy-policy", "/image-credits"];
  return [
    ...fixed.map((path) => ({ url: `${site.domain}${path || "/"}`, lastModified: new Date("2026-11-12"), changeFrequency: "monthly" as const, priority: path === "" ? 1 : .7 })),
    ...services.map((item) => ({ url: `${site.domain}/services/${item.slug}`, lastModified: new Date("2026-11-12"), changeFrequency: "monthly" as const, priority: .65 })),
    ...countries.map((item) => ({ url: `${site.domain}/study-abroad/${item.slug}`, lastModified: new Date("2026-11-12"), changeFrequency: "monthly" as const, priority: .8 })),
    ...posts.map((item) => ({ url: `${site.domain}/blog/${item.slug}`, lastModified: new Date(item.date), changeFrequency: "yearly" as const, priority: .55 })),
  ];
}
