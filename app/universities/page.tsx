import Link from "next/link";
import Breadcrumb from "@/components/Breadcrumb";
import UniversityDirectory from "@/components/UniversityDirectory";
import CTASection from "@/components/CTASection";
import CmsPageSectionFlow from "@/components/CmsPageSectionFlow";
import JsonLd from "@/components/JsonLd";
import { featuredUniversities, institutions, site } from "@/lib/content";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { slugify } from "@/lib/slugs";
import { getPublishedRecord, getPublishedRecords } from "@/lib/cms/public";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export const metadata = pageMetadata("University and College Directory", "Search institutions currently listed on Desire Educational Consultancy's public website by name and destination. Listings do not imply a recruitment partnership.", "/universities");

type DirectoryInstitution = { name: string; country: string; slug: string; url?: string; status?: string; statusUrl?: string; recordSlug?: string };
type Section = Record<string, unknown>;
const value = (section: Section, key: string, fallback = "") => typeof section[key] === "string" ? section[key] as string : fallback;
const safeExternalUrl = (input: unknown) => {
  if (typeof input !== "string") return "";
  try { const url = new URL(input); return url.protocol === "https:" ? url.toString() : ""; } catch { return ""; }
};

export default async function UniversitiesPage({ searchParams }: { searchParams: { country?: string; q?: string } }) {
  const [cmsInstitutions, pageRecord] = await Promise.all([
    getPublishedRecords("universities"),
    getPublishedRecord("pages", "universities"),
  ]);
  const sections = mergeRoutePageSections("universities", pageRecord?.data?.sections);
  const directoryItems: DirectoryInstitution[] = cmsInstitutions === null ? institutions : cmsInstitutions.map((record) => {
    const data = record.data ?? {};
    return {
      name: record.title,
      country: String(data.country ?? data.countryName ?? "Confirm destination"),
      slug: String(data.slug ?? ""),
      url: safeExternalUrl(data.url) || undefined,
      status: typeof data.status === "string" ? data.status : "",
      statusUrl: safeExternalUrl(data.statusUrl) || undefined,
      recordSlug: record.slug ?? slugify(record.title),
    };
  });
  const featuredSection = sections.featured;
  const featuredCards = Array.isArray(featuredSection.cards) ? featuredSection.cards.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object" && !Array.isArray(item)) : featuredUniversities;
  const itemList = { "@context": "https://schema.org", "@type": "ItemList", name: "Institutions mentioned by Desire Educational Consultancy", numberOfItems: directoryItems.length, itemListElement: directoryItems.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, url: item.url })) };
  return <>
    <JsonLd data={itemList} /><JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Universities", item: `${site.domain}/universities` }])} />
    <CmsPageSectionFlow sectionKeys={Object.keys(sections).filter((key) => sections[key]?.visible !== false)} order={pageRecord?.data.sectionOrder}>
    {sections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Universities" }]} /><span className="eyebrow"><i />{value(sections.hero, "eyebrow", "Institution directory")}</span><h1>{value(sections.hero, "heading", "Discover academic possibilities.")}</h1><p>{value(sections.hero, "description")}</p></div><div className="page-hero-aside"><p>{value(sections.hero, "aside")}</p></div></div></section>}
    {sections.featured.visible !== false && <section className="section shell"><div className="section-heading"><div><span className="eyebrow"><i />{value(featuredSection, "eyebrow", "Official university sources")}</span><h2>{value(featuredSection, "heading", "Six places to begin your research.")}</h2><p>{value(featuredSection, "description")}</p></div></div><div className="directory-grid">{featuredCards.map((university, index) => {
      const name = value(university, "name", `Institution ${index + 1}`);
      const admissions = safeExternalUrl(university.admissions);
      const funding = safeExternalUrl(university.funding);
      return <article className="institution-card" key={`${name}-${index}`}><div><div className="institution-card-foot"><span>{value(university, "country")} · {value(university, "city")}</span></div><h3><Link href={`/universities/${slugify(name)}`}>{name}</Link></h3></div><div className="institution-card-foot" style={{ alignItems: "flex-start", flexDirection: "column" }}>{admissions && <a href={admissions} target="_blank" rel="noreferrer">{value(university, "admissionsLabel", "Admissions information")} ↗</a>}{funding && <a href={funding} target="_blank" rel="noreferrer">{value(university, "fundingLabel", "Funding information")} ↗</a>}</div></article>;
    })}</div><p className="review-note">{value(featuredSection, "sourceNote")}</p></section>}
    {sections.directory.visible !== false && <section className="section section-paper"><div className="shell"><UniversityDirectory items={directoryItems} initialCountry={searchParams.country} initialQuery={searchParams.q} copy={sections.directory} /><p className="directory-note">{value(sections.directory, "sourceNote")}</p></div></section>}
    {sections.callToAction.visible !== false && <CTASection title={value(sections.callToAction, "title")} copy={value(sections.callToAction, "copy")} button={value(sections.callToAction, "button")} href={value(sections.callToAction, "href", "/contact")} />}
    </CmsPageSectionFlow>
  </>;
}
