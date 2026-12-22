import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import JsonLd from "@/components/JsonLd";
import CTASection from "@/components/CTASection";
import CmsPageSectionFlow from "@/components/CmsPageSectionFlow";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site } from "@/lib/content";
import { getPublishedRecord } from "@/lib/cms/public";
import { arrivalPage } from "@/lib/cms/default-page-content";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export const metadata = pageMetadata("Arrival and Settlement Guides", "Country-specific guidance for the first days in New Zealand or the United States, with links to official travel and student sources.", "/arrival");

function isArrivalGuide(value: unknown): value is typeof arrivalPage.countries[number] {
  if (!value || typeof value !== "object") return false;
  const guide = value as Record<string, unknown>;
  return typeof guide.country === "string" && typeof guide.slug === "string" && Array.isArray(guide.points)
    && guide.points.every((item) => typeof item === "string") && Array.isArray(guide.links)
    && guide.links.every((item) => Boolean(item && typeof item === "object" && typeof (item as Record<string, unknown>).label === "string" && typeof (item as Record<string, unknown>).href === "string" && String((item as Record<string, unknown>).href).startsWith("https://")));
}

export default async function ArrivalPage() {
  const [record, pageRecord] = await Promise.all([getPublishedRecord("studentSupport", arrivalPage.slug), getPublishedRecord("pages", "arrival")]);
  const sections = mergeRoutePageSections("arrival", pageRecord?.data?.sections);
  const content = { ...arrivalPage, ...(record?.data as Partial<typeof arrivalPage> | undefined) };
  const countryGuides = Array.isArray(content.countries) ? content.countries.filter(isArrivalGuide) : arrivalPage.countries;
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Arrival", item: `${site.domain}/arrival` }])} />
    <CmsPageSectionFlow sectionKeys={Object.keys(sections).filter((key) => sections[key]?.visible !== false)} order={pageRecord?.data.sectionOrder}>
    {sections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Arrival and settlement" }]} /><span className="eyebrow"><i />{content.heroEyebrow}</span><h1>{content.heroTitle}</h1><p>{content.heroIntro}</p></div><div className="page-hero-aside"><p>{content.heroAside}</p></div></div></section>}
    {sections.countryGuides.visible !== false && <section className="section shell arrival-country-grid">{countryGuides.map((guide) => <article className="arrival-country-card" key={guide.slug}><span className="eyebrow"><i />{guide.country}</span><h2>{guide.country}: {String(sections.countryGuides.firstWeekSuffix)}</h2><ul>{guide.points.map((item) => <li key={item}><CheckCircle2 size={16} />{item}</li>)}</ul><div className="arrival-links">{guide.links.map((link) => <a href={link.href} target="_blank" rel="noreferrer" key={link.href}>{link.label}<ArrowRight size={15} /></a>)}<Link href={`/study-abroad/${guide.slug}/${guide.slug === "new-zealand" ? "arrival-settlement" : "arrival-and-support"}`}>{String(sections.countryGuides.detailedGuideLabel)} <ArrowRight size={15} /></Link></div></article>)}</section>}
    {sections.callToAction.visible !== false && <CTASection title={content.callToActionTitle} copy={content.callToActionCopy} button={String(sections.callToAction.button)} href={String(sections.callToAction.href)} />}
    </CmsPageSectionFlow>
  </>;
}
