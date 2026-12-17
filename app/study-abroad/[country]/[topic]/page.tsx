import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ExternalLink } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import FAQList from "@/components/FAQList";
import CTASection from "@/components/CTASection";
import JsonLd from "@/components/JsonLd";
import { countries, site } from "@/lib/content";
import { destinationGuides, getDestinationGuide } from "@/lib/guide-content";
import { breadcrumbSchema, pageMetadata } from "@/lib/metadata";
import { getPublishedRecord } from "@/lib/cms/public";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";
import type { GuidePageContent } from "@/lib/guide-content";
import type { Metadata } from "next";

export const dynamicParams = true;
export function generateStaticParams() {
  return Object.entries(destinationGuides).flatMap(([country, guides]) => guides.map(({ slug }) => ({ country, topic: slug })));
}

export async function generateMetadata({ params }: { params: { country: string; topic: string } }): Promise<Metadata> {
  const country = countries.find(({ slug }) => slug === params.country);
  const destination = await getPublishedRecord("destinations", params.country);
  const fallback = getDestinationGuide(params.country, params.topic);
  const stored = Array.isArray(destination?.data?.guides) ? destination.data.guides : [];
  const guide = cmsGuide(stored.find((item) => item && typeof item === "object" && (item as Record<string, unknown>).slug === params.topic), fallback, params.topic);
  if (!country || !guide) return {};
  return pageMetadata(`${guide.title} | ${country.name}`, guide.intro, `/study-abroad/${country.slug}/${guide.slug}`, country.image);
}

function cmsGuide(value: unknown, fallback: GuidePageContent | undefined, requestedSlug: string): GuidePageContent | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return fallback;
  const candidate = value as Record<string, unknown>;
  if (candidate.slug !== requestedSlug || typeof candidate.title !== "string" || typeof candidate.eyebrow !== "string" || typeof candidate.intro !== "string" || !Array.isArray(candidate.blocks) || !Array.isArray(candidate.officialLinks)) return fallback;
  const blocks = candidate.blocks.flatMap((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return [];
    const block = item as Record<string, unknown>;
    if (typeof block.heading !== "string" || typeof block.body !== "string") return [];
    return [{ heading: block.heading, body: block.body, ...(Array.isArray(block.bullets) ? { bullets: block.bullets.filter((bullet): bullet is string => typeof bullet === "string") } : {}) }];
  });
  const officialLinks = candidate.officialLinks.flatMap((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return [];
    const link = item as Record<string, unknown>;
    if (typeof link.label !== "string" || typeof link.href !== "string") return [];
    try { const url = new URL(link.href); return url.protocol === "https:" ? [{ label: link.label, href: url.toString() }] : []; } catch { return []; }
  });
  if (!blocks.length) return fallback;
  return { slug: requestedSlug, title: candidate.title, eyebrow: candidate.eyebrow, intro: candidate.intro, blocks, officialLinks, landing: candidate.landing === true };
}

export default async function DestinationGuidePage({ params }: { params: { country: string; topic: string } }) {
  const country = countries.find(({ slug }) => slug === params.country);
  const [destinationRecord, pageRecord] = await Promise.all([getPublishedRecord("destinations", params.country), getPublishedRecord("pages", "destination-guide-detail")]);
  const fallbackGuide = getDestinationGuide(params.country, params.topic);
  const storedGuides = Array.isArray(destinationRecord?.data?.guides) ? destinationRecord.data.guides : [];
  const guide = cmsGuide(storedGuides.find((item) => item && typeof item === "object" && (item as Record<string, unknown>).slug === params.topic), fallbackGuide, params.topic);
  if (!country || !guide) notFound();
  const sections = mergeRoutePageSections("destination-guide-detail", pageRecord?.data?.sections);
  const related = destinationGuides[country.slug] || [];
  const breadcrumbs = breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Study abroad", item: `${site.domain}/study-abroad` }, { name: country.name, item: `${site.domain}/study-abroad/${country.slug}` }, { name: guide.title, item: `${site.domain}/study-abroad/${country.slug}/${guide.slug}` }]);
  return <>
    <JsonLd data={breadcrumbs} />
    {sections.hero.visible !== false && <section className={`page-hero${guide.landing ? " destination-landing-hero" : ""}`}><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Study abroad", href: "/study-abroad" }, { label: country.name, href: `/study-abroad/${country.slug}` }, { label: guide.title }]} /><span className="eyebrow"><i />{guide.eyebrow} · {country.name}</span><h1>{guide.title}.</h1><p>{guide.intro}</p></div><div className="page-hero-aside"><p>{String(sections.hero.reviewPrefix)}</p><Link className="text-link" href={String(sections.hero.counsellorHref)}>{String(sections.hero.counsellorLink)} <ArrowRight size={15} /></Link></div></div></section>}
    <section className="section shell destination-guide-layout"><main className="destination-guide-main">{sections.blocks.visible !== false && <div className="guide-block-grid">{guide.blocks.map((block, index) => <article className={`guide-block guide-block-${index + 1}`} key={block.heading}><span className="eyebrow"><i />{String(index + 1).padStart(2, "0")} / {guide.eyebrow}</span><h2>{block.heading}</h2><p>{block.body}</p>{block.bullets && <ul>{block.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}</article>)}</div>}
      {sections.officialSources.visible !== false && <div className="official-source-panel"><div><span className="eyebrow"><i />{String(sections.officialSources.eyebrow)}</span><h2>{String(sections.officialSources.heading)}</h2><p>{String(sections.officialSources.description)}</p></div><div className="official-source-links">{guide.officialLinks.map((link) => <a key={link.href} href={link.href} target="_blank" rel="noreferrer">{link.label}<ExternalLink size={15} /></a>)}</div></div>}
      {guide.slug === "financial-documentation" && sections.financialWarning.visible !== false && <div className="finance-warning destination-warning"><span className="eyebrow"><i />{String(sections.financialWarning.eyebrow)}</span><h2>{String(sections.financialWarning.heading)}</h2><p>{String(sections.financialWarning.copy)}</p></div>}
      {guide.slug === "arrival-settlement" && sections.arrivalChecklist.visible !== false && <div className="guide-checklist"><span className="eyebrow"><i />{String(sections.arrivalChecklist.eyebrow)}</span><h2>{String(sections.arrivalChecklist.newZealandHeading)}</h2><ul>{(Array.isArray(sections.arrivalChecklist.newZealandItems) ? sections.arrivalChecklist.newZealandItems : []).map((item) => <li key={String(item)}>{String(item)}</li>)}</ul></div>}
      {guide.slug === "arrival-and-support" && sections.arrivalChecklist.visible !== false && <div className="guide-checklist"><span className="eyebrow"><i />{String(sections.arrivalChecklist.eyebrow)}</span><h2>{String(sections.arrivalChecklist.usaHeading)}</h2><ul>{(Array.isArray(sections.arrivalChecklist.usaItems) ? sections.arrivalChecklist.usaItems : []).map((item) => <li key={String(item)}>{String(item)}</li>)}</ul></div>}
      {guide.landing && sections.landing.visible !== false && <div className="destination-landing-cta"><span className="eyebrow"><i />{String(sections.landing.eyebrow)}</span><h2>{String(sections.landing.heading)}</h2><p>{String(sections.landing.description)}</p><Link className="button button-primary" href={String(sections.landing.href)}>{String(sections.landing.button)} <ArrowRight size={16} /></Link></div>}
    </main>{sections.sidebar.visible !== false && <aside className="destination-guide-aside"><span className="eyebrow"><i />{String(sections.sidebar.eyebrow)} {country.name}</span><h2>{String(sections.sidebar.heading)}</h2><nav>{related.filter((item) => item.slug !== guide.slug).slice(0, 10).map((item) => <Link href={`/study-abroad/${country.slug}/${item.slug}`} key={item.slug}>{item.title}<ArrowRight size={14} /></Link>)}</nav><p>{String(sections.sidebar.note)}</p></aside>}</section>
    {(guide.slug === "student-visa" || guide.slug === "f1-visa") && sections.visaFaqs.visible !== false ? <FAQList items={sections.visaFaqs.items as [string, string][]} title={String(sections.visaFaqs.title)} /> : null}
    {sections.callToAction.visible !== false && <CTASection title={`${String(sections.callToAction.titlePrefix)} ${country.name}.`} copy={String(sections.callToAction.copy)} button={String(sections.callToAction.button)} href={String(sections.callToAction.href)} />}
  </>;
}
