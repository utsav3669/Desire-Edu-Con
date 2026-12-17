import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ArrowRight, Globe2 } from "lucide-react";
import { notFound } from "next/navigation";
import Breadcrumb from "@/components/Breadcrumb";
import JsonLd from "@/components/JsonLd";
import { countries, featuredUniversities, institutions, site } from "@/lib/content";
import { breadcrumbSchema, pageMetadata } from "@/lib/metadata";
import { slugify } from "@/lib/slugs";
import { getPublishedRecord, getPublishedRecords } from "@/lib/cms/public";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

const profileSlugs = Array.from(new Set([
  ...institutions.map((item) => slugify(item.name)),
  ...featuredUniversities.map((item) => slugify(item.name)),
]));

export function generateStaticParams() {
  return profileSlugs.map((slug) => ({ slug }));
}

export const dynamicParams = true;

function safeExternalUrl(value: unknown) {
  if (typeof value !== "string") return undefined;
  try { const url = new URL(value); return url.protocol === "https:" ? url.toString() : undefined; } catch { return undefined; }
}

async function getProfile(slug: string) {
  const cmsInstitutions = await getPublishedRecords("universities");
  const record = cmsInstitutions?.find((item) => item.slug === slug);
  if (record) {
    const data = record.data ?? {};
    const rawCountry = String(data.countryName ?? data.country ?? "");
    const countryInfo = countries.find((item) => item.slug.toLowerCase() === rawCountry.toLowerCase() || item.short.toLowerCase() === rawCountry.toLowerCase());
    const institution = {
      name: record.title,
      country: rawCountry,
      slug: countryInfo?.slug ?? String(data.slug ?? ""),
      url: safeExternalUrl(data.url),
      status: typeof data.status === "string" ? data.status : "",
      statusUrl: safeExternalUrl(data.statusUrl),
    };
    const staticFeatured = featuredUniversities.find((item) => item.name === record.title);
    const featured = data.featured === true ? staticFeatured ?? null : null;
    return { institution, featured, name: record.title, country: countryInfo?.name ?? (rawCountry || "Confirm with the institution") };
  }
  const institution = institutions.find((item) => slugify(item.name) === slug);
  const featured = featuredUniversities.find((item) => slugify(item.name) === slug);
  if (!institution && !featured) return null;
  const name = institution?.name || featured!.name;
  const country = countries.find((item) => item.slug === institution?.slug)?.name || featured?.country || "Confirm with the institution";
  return { institution, featured, name, country };
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const profile = await getProfile(params.slug);
  if (!profile) return { title: "Institution not found" };
  return pageMetadata(`${profile.name} | Institution Research`, `Official source links and research notes for ${profile.name}. Confirm course, intake, fees, entry rules and provider status directly with the institution.`, `/universities/${params.slug}`);
}

export default async function UniversityProfilePage({ params }: { params: { slug: string } }) {
  const [profile, pageRecord] = await Promise.all([getProfile(params.slug), getPublishedRecord("pages", "university-detail")]);
  if (!profile) notFound();
  const sections = mergeRoutePageSections("university-detail", pageRecord?.data?.sections);
  const { institution, featured, name, country } = profile;
  const website = institution?.url;
  const statusUrl = institution?.statusUrl;
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Universities", item: `${site.domain}/universities` }, { name, item: `${site.domain}/universities/${params.slug}` }])} />
    {sections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Universities", href: "/universities" }, { label: name }]} /><span className="eyebrow"><i />{String(sections.hero.eyebrow)}</span><h1>{name}</h1><p>{country} · {String(sections.hero.descriptionSuffix)}</p></div><div className="page-hero-aside"><p>{String(sections.hero.aside)}</p></div></div></section>}
    <section className="section shell"><div className="profile-source-grid">
      {sections.officialSources.visible !== false && <article className="content-card"><span className="eyebrow"><i />{String(sections.officialSources.eyebrow)}</span><h2>{String(sections.officialSources.heading)}</h2>{statusUrl ? <p className="institution-status">{institution?.status || String(sections.officialSources.statusLabel)}</p> : null}
        <div className="profile-source-links">
          {statusUrl ? <a href={statusUrl} target="_blank" rel="noreferrer"><Globe2 size={17} />{String(sections.officialSources.statusLink)} <ArrowUpRight size={15} /></a> : website ? <a href={website} target="_blank" rel="noreferrer"><Globe2 size={17} />{String(sections.officialSources.websiteLink)} <ArrowUpRight size={15} /></a> : null}
          {featured && <a href={featured.admissions} target="_blank" rel="noreferrer">{featured.admissionsLabel} <ArrowUpRight size={15} /></a>}
          {featured && <a href={featured.funding} target="_blank" rel="noreferrer">{featured.fundingLabel} <ArrowUpRight size={15} /></a>}
        </div>
      </article>}
      {sections.checklist.visible !== false && <article className="content-card"><span className="eyebrow"><i />{String(sections.checklist.eyebrow)}</span><h2>{String(sections.checklist.heading)}</h2><ul className="profile-checklist">{(Array.isArray(sections.checklist.items) ? sections.checklist.items : []).map((item) => <li key={String(item)}>{String(item)}</li>)}</ul></article>}
    </div>{sections.note.visible !== false && <p className="review-note">{String(sections.note.text)}</p>}{sections.nextLinks.visible !== false && <div className="profile-next-links"><Link className="text-link" href="/courses">{String(sections.nextLinks.courses)} <ArrowRight size={15} /></Link><Link className="text-link" href="/plan-your-finances">{String(sections.nextLinks.finances)} <ArrowRight size={15} /></Link><Link className="text-link" href="/universities">{String(sections.nextLinks.directory)} <ArrowRight size={15} /></Link></div>}</section>
  </>;
}
