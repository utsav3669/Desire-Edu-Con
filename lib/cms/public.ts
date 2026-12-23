import "server-only";
import { unstable_cache } from "next/cache";
import { site } from "@/lib/content";
import { cmsSql } from "@/lib/cms/db";

export type PublicSiteSettings = typeof site & { logo?: string; favicon?: string; copyright?: string; seoTitle?: string; seoDescription?: string };

const publicCollections = new Set(["homepage", "pages", "services", "about", "blogPosts", "blogCategories", "destinations", "contact", "siteSettings", "faqs", "testimonials", "universities", "courses", "scholarships", "team", "branches", "financialGuides", "studentSupport", "parentGuides", "interviewQuestions", "imageCredits", "navigation", "privacyPolicy", "seoSettings"]);

function readCollection(collection: string) {
  return unstable_cache(async () => {
    const sql = cmsSql();
    return sql.query(
      `SELECT id, title, slug, status, position, scheduled_at, data FROM cms_${collection} WHERE status = 'published' ORDER BY position ASC, title ASC`,
    ) as unknown as Promise<Array<{ id: string; title: string; slug: string | null; status: string; position: number; scheduled_at: Date | null; data: Record<string, unknown> }>>;
  }, [`cms-public-${collection}`], { revalidate: 300, tags: [`cms-${collection}`] });
}

const collectionReaders = new Map<string, ReturnType<typeof readCollection>>();

function normalizeSiteSettings(input: Record<string, unknown> | undefined): PublicSiteSettings {
  const settings = { ...site } as PublicSiteSettings;
  if (!input) return settings;
  const textKeys = ["name", "shortName", "email", "phone", "internationalPhone", "whatsappPhone", "whatsappUrl", "address", "established", "director", "hours", "description", "logo", "favicon", "copyright", "seoTitle", "seoDescription"] as const;
  for (const key of textKeys) {
    const value = input[key];
    if (typeof value === "string" && value.trim() && value.length <= 2000) settings[key] = value.trim();
  }
  try {
    const domain = new URL(settings.domain);
    settings.domain = domain.protocol === "https:" ? domain.origin : site.domain;
  } catch { settings.domain = site.domain; }
  try {
    const whatsapp = new URL(settings.whatsappUrl);
    if (whatsapp.protocol !== "https:") settings.whatsappUrl = site.whatsappUrl;
  } catch { settings.whatsappUrl = site.whatsappUrl; }
  for (const key of ["logo", "favicon"] as const) {
    const value = settings[key];
    if (value && !value.startsWith("/") && !/^https:\/\//i.test(value)) settings[key] = undefined;
  }
  if (Array.isArray(input.socials)) {
    settings.socials = input.socials.slice(0, 10).flatMap((value) => {
      if (!value || typeof value !== "object") return [];
      const item = value as Record<string, unknown>;
      if (typeof item.label !== "string" || typeof item.href !== "string") return [];
      try { const href = new URL(item.href); return href.protocol === "https:" ? [{ label: item.label.slice(0, 80), href: href.toString() }] : []; }
      catch { return []; }
    });
  }
  return settings;
}

export async function getPublishedRecords(collection: string) {
  if (!process.env.DATABASE_URL || !publicCollections.has(collection)) return null;
  try {
    let reader = collectionReaders.get(collection);
    if (!reader) { reader = readCollection(collection); collectionReaders.set(collection, reader); }
    return await reader();
  } catch (error) {
    console.error(`Unable to load published CMS content for ${collection}.`, error);
    return null;
  }
}

const readSettings = unstable_cache(async (): Promise<PublicSiteSettings> => {
  const sql = cmsSql();
  const rows = await sql.query(
    "SELECT data FROM cms_siteSettings WHERE slug = $1 AND status = 'published' LIMIT 1", ["global"],
  ) as unknown as Array<{ data: Record<string, unknown> }>;
  return normalizeSiteSettings(rows[0]?.data);
}, ["cms-public-site-settings"], { revalidate: 300, tags: ["cms-site-settings"] });

export async function getPublicSiteSettings(): Promise<PublicSiteSettings> {
  if (!process.env.DATABASE_URL) return site;
  try { return await readSettings(); } catch (error) {
    console.error("Unable to load CMS site settings; using the published website defaults.", error);
    return site;
  }
}

export async function getPublishedRecord(collection: string, slug: string) {
  const rows = await getPublishedRecords(collection);
  return rows?.find((row) => row.slug === slug) ?? null;
}

