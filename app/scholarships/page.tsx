import { ArrowRight } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import { ScholarshipExplorer } from "@/components/ScholarshipExplorer";
import CTASection from "@/components/CTASection";
import CmsPageSectionFlow from "@/components/CmsPageSectionFlow";
import JsonLd from "@/components/JsonLd";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site } from "@/lib/content";
import { scholarshipRecords, type ScholarshipRecord } from "@/lib/scholarship-data";
import { getPublishedRecord, getPublishedRecords } from "@/lib/cms/public";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export const metadata = pageMetadata("Scholarship Opportunities", "Explore scholarship search filters and learn how to verify eligibility, award terms and deadlines through official sources.", "/scholarships");

export default async function ScholarshipPage() {
  const [cmsScholarships, pageRecord] = await Promise.all([getPublishedRecords("scholarships"), getPublishedRecord("pages", "scholarships")]);
  const sections = mergeRoutePageSections("scholarships", pageRecord?.data?.sections);
  const records: ScholarshipRecord[] = cmsScholarships === null ? scholarshipRecords : cmsScholarships.map((record) => {
    const data = record.data ?? {};
    const text = (key: string) => typeof data[key] === "string" ? String(data[key]) : "";
    let officialUrl = "";
    try { const url = new URL(text("officialUrl")); if (url.protocol === "https:") officialUrl = url.toString(); } catch {}
    return {
      id: record.slug ?? record.id, title: record.title, institution: text("institution"), country: text("country"),
      level: text("level"), type: text("type"), coverage: text("coverage"), eligibility: text("eligibility"),
      application: text("application"), timing: text("timing"), officialUrl, reviewedAt: text("reviewedAt") || "2026-12-08",
    };
  });
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Scholarships", item: `${site.domain}/scholarships` }])} />
    <CmsPageSectionFlow sectionKeys={Object.keys(sections).filter((key) => sections[key]?.visible !== false)} order={pageRecord?.data.sectionOrder}>
    {sections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Scholarships" }]} /><span className="eyebrow"><i />{String(sections.hero.eyebrow)}</span><h1>{String(sections.hero.heading)}</h1><p>{String(sections.hero.description)}</p></div><div className="page-hero-aside"><p>{String(sections.hero.aside)}</p></div></div></section>}
    {sections.explorer?.visible !== false && <section className="section shell"><ScholarshipExplorer records={records} /></section>}
    {sections.checklist.visible !== false && <section className="section section-paper"><div className="shell"><span className="eyebrow"><i />{String(sections.checklist.eyebrow)}</span><h2>{String(sections.checklist.heading)}</h2><div className="country-section-grid">{(Array.isArray(sections.checklist.points) ? sections.checklist.points : []).map((item, index) => <article className="country-info-block" key={`${String(item)}-${index}`}><span className="eyebrow"><i />{String(index + 1).padStart(2, "0")}</span><h3>{String(item)}</h3><p>{String(sections.checklist.itemCopy)}</p></article>)}</div><p><a className="text-link" href={String(sections.checklist.referenceUrl).startsWith("https://") ? String(sections.checklist.referenceUrl) : "https://educationusa.state.gov/your-5-steps-us-study/finance-your-studies"} target="_blank" rel="noreferrer">{String(sections.checklist.referenceLabel)} <ArrowRight size={15} /></a></p></div></section>}
    {sections.callToAction?.visible !== false && <CTASection title={String(sections.callToAction?.title ?? "Include scholarships in a realistic budget.")} copy={String(sections.callToAction?.copy ?? "Treat an award as confirmed only when the institution has issued its decision in writing.")} button={String(sections.callToAction?.button ?? "Plan your study finances")} href={String(sections.callToAction?.href ?? "/plan-your-finances")} />}
    </CmsPageSectionFlow>
  </>;
}
