import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import SectionHeading from "@/components/SectionHeading";
import CTASection from "@/components/CTASection";
import CmsPageSectionFlow from "@/components/CmsPageSectionFlow";
import JsonLd from "@/components/JsonLd";
import { financeSections } from "@/lib/guide-content";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site } from "@/lib/content";
import { getPublishedRecord, getPublishedRecords } from "@/lib/cms/public";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export const metadata = pageMetadata("Plan Your Study Finances", "A practical study budget, financial readiness check and document guidance for students and families planning study abroad.", "/plan-your-finances");

export default async function FinanceHubPage() {
  const [cmsGuides, pageRecord] = await Promise.all([getPublishedRecords("financialGuides"), getPublishedRecord("pages", "plan-your-finances")]);
  const pageSections = mergeRoutePageSections("plan-your-finances", pageRecord?.data?.sections);
  const guides = cmsGuides?.filter((record) => record.slug && record.slug !== "hub").map((record) => ({
    slug: record.slug as string,
    title: typeof record.data.title === "string" ? record.data.title : record.title,
    description: typeof record.data.description === "string" ? record.data.description : "",
  }));
  const sections = guides?.length ? guides : financeSections;
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Plan your finances", item: `${site.domain}/plan-your-finances` }])} />
    <CmsPageSectionFlow sectionKeys={Object.keys(pageSections).filter((key) => pageSections[key]?.visible !== false)} order={pageRecord?.data.sectionOrder}>
    {pageSections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Plan your finances" }]} /><span className="eyebrow"><i />{String(pageSections.hero.eyebrow)}</span><h1>{String(pageSections.hero.heading)}</h1><p>{String(pageSections.hero.description)}</p></div><div className="page-hero-aside"><p>{String(pageSections.hero.aside)}</p></div></div></section>}
    {pageSections.guides.visible !== false && <section className="section shell"><SectionHeading eyebrow={String(pageSections.guides.eyebrow)} title={String(pageSections.guides.heading)} copy={String(pageSections.guides.description)} /><div className="finance-hub-grid">{sections.map((item, index) => <Link className="finance-hub-card" href={`/plan-your-finances/${item.slug}`} key={item.slug}><span className="finance-hub-number">{String(index + 1).padStart(2, "0")}</span><div><h2>{item.title}</h2><p>{item.description}</p><span className="text-link">{String(pageSections.guides.linkLabel)} <ArrowRight size={15} /></span></div><ArrowUpRight className="finance-card-arrow" size={18} /></Link>)}</div></section>}
    {pageSections.integrity.visible !== false && <section className="section section-paper"><div className="shell finance-hub-callout"><div><span className="eyebrow"><i />{String(pageSections.integrity.eyebrow)}</span><h2>{String(pageSections.integrity.heading)}</h2><p>{String(pageSections.integrity.description)}</p></div><Link className="button button-primary" href={String(pageSections.integrity.href)}>{String(pageSections.integrity.button)} <ArrowRight size={16} /></Link></div></section>}
    {pageSections.callToAction.visible !== false && <CTASection title={String(pageSections.callToAction.title)} copy={String(pageSections.callToAction.copy)} button={String(pageSections.callToAction.button)} href={String(pageSections.callToAction.href)} />}
    </CmsPageSectionFlow>
  </>;
}
