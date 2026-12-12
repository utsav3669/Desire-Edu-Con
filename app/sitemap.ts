import type { MetadataRoute } from "next";
import { countries, featuredUniversities, institutions, posts, services, site } from "@/lib/content";
import { destinationGuides, financeSections } from "@/lib/guide-content";
import { slugify } from "@/lib/slugs";
import { courseCatalogue } from "@/lib/course-catalogue";

export default function sitemap(): MetadataRoute.Sitemap {
  const fixed = ["", "/about", "/about/team-office", "/services", "/study-abroad", "/universities", "/courses", "/scholarships", "/plan-your-finances", "/prepare", "/arrival", "/student-support", "/parents", "/appointments", "/success-stories", "/faqs", "/interview-preparation", "/blog", "/contact", "/privacy-policy", "/image-credits"];
  const primaryGuides = Object.entries(destinationGuides).flatMap(([country, guides]) => guides.map((guide) => `/study-abroad/${country}/${guide.slug}`));
  const universityProfiles = Array.from(new Set([...institutions.map((item) => slugify(item.name)), ...featuredUniversities.map((item) => slugify(item.name))])).map((slug) => `/universities/${slug}`);
  return [
    ...fixed.map((path) => ({ url: `${site.domain}${path || "/"}`, lastModified: new Date("2026-11-12"), changeFrequency: "monthly" as const, priority: path === "" ? 1 : .7 })),
    ...services.map((item) => ({ url: `${site.domain}/services/${item.slug}`, lastModified: new Date("2026-11-12"), changeFrequency: "monthly" as const, priority: .65 })),
    ...countries.map((item) => ({ url: `${site.domain}/study-abroad/${item.slug}`, lastModified: new Date("2026-11-12"), changeFrequency: "monthly" as const, priority: .8 })),
    ...primaryGuides.map((path) => ({ url: `${site.domain}${path}`, lastModified: new Date("2026-12-08"), changeFrequency: "monthly" as const, priority: .75 })),
    ...financeSections.map((item) => ({ url: `${site.domain}/plan-your-finances/${item.slug}`, lastModified: new Date("2026-12-08"), changeFrequency: "monthly" as const, priority: .75 })),
    ...universityProfiles.map((path) => ({ url: `${site.domain}${path}`, lastModified: new Date("2026-12-08"), changeFrequency: "monthly" as const, priority: .65 })),
    ...courseCatalogue.map((course) => ({ url: `${site.domain}/courses/${course.id}`, lastModified: new Date(course.reviewedAt), changeFrequency: "monthly" as const, priority: .7 })),
    ...posts.map((item) => ({ url: `${site.domain}/blog/${item.slug}`, lastModified: new Date(item.date), changeFrequency: "yearly" as const, priority: .55 })),
  ];
}
