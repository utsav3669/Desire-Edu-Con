import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import FAQList from "@/components/FAQList";
import CTASection from "@/components/CTASection";
import CmsPageSectionFlow from "@/components/CmsPageSectionFlow";
import JsonLd from "@/components/JsonLd";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site } from "@/lib/content";
import { getPublishedRecord } from "@/lib/cms/public";
import { parentPage } from "@/lib/cms/default-page-content";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export const metadata = pageMetadata("Parent Information Centre", "A practical study-abroad information centre for parents covering costs, funding, safety, insurance, student responsibilities and family counselling.", "/parents");

export default async function ParentsPage() {
  const [record, pageRecord] = await Promise.all([getPublishedRecord("parentGuides", parentPage.slug), getPublishedRecord("pages", "parents")]);
  const sections = mergeRoutePageSections("parents", pageRecord?.data?.sections);
  const content = { ...parentPage, ...(record?.data as Partial<typeof parentPage> | undefined) };
  const nextStepLinks = Array.isArray(sections.nextSteps.links) ? sections.nextSteps.links.flatMap((item) => item && typeof item === "object" && typeof item.label === "string" && typeof item.href === "string" && item.href.startsWith("/") ? [item as { label: string; href: string }] : []) : [];
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Parents", item: `${site.domain}/parents` }])} />
    <CmsPageSectionFlow sectionKeys={Object.keys(sections).filter((key) => sections[key]?.visible !== false)} order={pageRecord?.data.sectionOrder}>
    {sections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Parents" }]} /><span className="eyebrow"><i />{content.heroEyebrow}</span><h1>{content.heroTitle}</h1><p>{content.heroIntro}</p></div><div className="page-hero-aside"><p>{content.heroAside}</p><Link className="text-link" href="/appointments">Request family counselling <ArrowRight size={15} /></Link></div></div></section>}
    {sections.topics.visible !== false && <section className="section shell"><div className="parent-topic-grid">{content.topics.map(([title, copy], index) => <article className="parent-topic" key={title}><span className="eyebrow"><i />0{index + 1} / {String(sections.topics.itemLabel)}</span><h2>{title}</h2><p>{copy}</p></article>)}</div></section>}
    {sections.nextSteps.visible !== false && <section className="section section-paper"><div className="shell"><span className="eyebrow"><i />{String(sections.nextSteps.eyebrow)}</span><h2>{String(sections.nextSteps.heading)}</h2><div className="parent-link-grid">{nextStepLinks.map((item) => <Link href={item.href} key={item.href}>{item.label} <ArrowRight size={15} /></Link>)}</div></div></section>}
    {sections.faqs.visible !== false && <FAQList items={content.faqs} title={content.faqTitle} />}
    {sections.callToAction.visible !== false && <CTASection title={content.callToActionTitle} copy={content.callToActionCopy} button={String(sections.callToAction.button)} href={String(sections.callToAction.href)} />}
    </CmsPageSectionFlow>
  </>;
}
