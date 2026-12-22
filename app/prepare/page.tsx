import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import CTASection from "@/components/CTASection";
import CmsPageSectionFlow from "@/components/CmsPageSectionFlow";
import JsonLd from "@/components/JsonLd";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site } from "@/lib/content";
import { getPublishedRecord } from "@/lib/cms/public";
import { preparePage } from "@/lib/cms/default-page-content";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export const metadata = pageMetadata("Prepare for Your Journey", "A practical pre-departure centre for students preparing documents, travel, health, accommodation and the first days abroad.", "/prepare");

const handbooks = ["New Zealand pre-departure handbook", "USA pre-departure handbook", "Financial documents checklist", "Student travel checklist", "Parent and family checklist"];

export default async function PreparePage() {
  const [record, pageRecord] = await Promise.all([getPublishedRecord("studentSupport", preparePage.slug), getPublishedRecord("pages", "prepare")]);
  const sections = mergeRoutePageSections("prepare", pageRecord?.data?.sections);
  const content = { ...preparePage, ...(record?.data as Partial<typeof preparePage> | undefined) };
  const topics = Array.isArray(content.topics) ? content.topics.filter((item): item is string => typeof item === "string") : preparePage.topics;
  const nextLinks = Array.isArray(content.nextLinks) ? content.nextLinks.filter((item): item is { label: string; href: string } => Boolean(item && typeof item.label === "string" && typeof item.href === "string" && item.href.startsWith("/"))) : preparePage.nextLinks;
  const resourceTitles = Array.isArray(sections.resources.titles) ? sections.resources.titles.filter((item): item is string => typeof item === "string") : handbooks;
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Prepare for your journey", item: `${site.domain}/prepare` }])} />
    <CmsPageSectionFlow sectionKeys={Object.keys(sections).filter((key) => sections[key]?.visible !== false)} order={pageRecord?.data.sectionOrder}>
    {sections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Prepare for your journey" }]} /><span className="eyebrow"><i />{content.heroEyebrow}</span><h1>{content.heroTitle}</h1><p>{content.heroIntro}</p></div><div className="page-hero-aside"><p>{content.heroAside}</p></div></div></section>}
    {sections.topics.visible !== false && <section className="section shell"><div className="prep-topic-grid">{topics.map((topic, index) => <article className="prep-topic" key={topic}><span className="prep-topic-index">{String(index + 1).padStart(2, "0")}</span><h2>{topic}</h2><p>{content.topicDescription}</p></article>)}</div></section>}
    {sections.resources.visible !== false && <section className="section section-paper"><div className="shell"><div className="resource-heading"><div><span className="eyebrow"><i />{String(sections.resources.eyebrow)}</span><h2>{String(sections.resources.heading)}</h2><p>{String(sections.resources.description)}</p></div></div><div className="handbook-grid">{resourceTitles.map((title) => <article className="handbook-card" key={title}><FileText size={22} /><div><span className="eyebrow"><i />{String(sections.resources.itemEyebrow)}</span><h3>{title}</h3><p>{String(sections.resources.itemDescription)}</p><button type="button" disabled aria-disabled="true">{String(sections.resources.unavailableLabel)}</button></div></article>)}</div></div></section>}
    {sections.nextLinks.visible !== false && <section className="section shell prep-next-links">{nextLinks.map((item) => <Link href={item.href} key={item.href}>{item.label} <ArrowRight size={15} /></Link>)}</section>}
    {sections.callToAction.visible !== false && <CTASection title={content.callToActionTitle} copy={content.callToActionCopy} button={String(sections.callToAction.button)} href={String(sections.callToAction.href)} />}
    </CmsPageSectionFlow>
  </>;
}
