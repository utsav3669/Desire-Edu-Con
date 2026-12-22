import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import Testimonials from "@/components/Testimonials";
import CTASection from "@/components/CTASection";
import CmsPageSectionFlow from "@/components/CmsPageSectionFlow";
import JsonLd from "@/components/JsonLd";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site, testimonials } from "@/lib/content";
import { getPublishedRecord, getPublishedRecords } from "@/lib/cms/public";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export const metadata = pageMetadata("Student Success Stories", "Read student testimonials published by Desire Educational Consultancy. Individual outcomes vary and are not guarantees.", "/success-stories");

export default async function SuccessStoriesPage() {
  const [cmsTestimonials, pageRecord] = await Promise.all([getPublishedRecords("testimonials"), getPublishedRecord("pages", "success-stories")]);
  const sections = mergeRoutePageSections("success-stories", pageRecord?.data?.sections);
  const stories = cmsTestimonials === null ? testimonials : cmsTestimonials.map((record) => {
    const data = record.data ?? {};
    return { name: record.title, quote: String(data.quote ?? ""), credential: String(data.credential ?? ""), institution: String(data.institution ?? ""), country: String(data.country ?? "") };
  }).filter((item) => item.quote.trim());
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Student stories", item: `${site.domain}/success-stories` }])} />
    <CmsPageSectionFlow sectionKeys={Object.keys(sections).filter((key) => sections[key]?.visible !== false)} order={pageRecord?.data.sectionOrder}>
    {sections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Student stories" }]} /><span className="eyebrow"><i />{String(sections.hero.eyebrow)}</span><h1>{String(sections.hero.heading)}</h1><p>{String(sections.hero.description)}</p></div><div className="page-hero-aside"><p>{String(sections.hero.aside)}</p></div></div></section>}
    {sections.stories.visible !== false && <section className="section story-section"><div className="shell story-layout"><div className="story-heading"><span className="eyebrow"><i />{String(sections.stories.eyebrow)}</span><h2>{String(sections.stories.heading)}</h2><p>{String(sections.stories.description)}</p><Link href={typeof sections.stories.linkUrl === "string" && sections.stories.linkUrl.startsWith("/") ? sections.stories.linkUrl : "/about#student-stories"} className="text-link">{String(sections.stories.linkLabel)} <ArrowRight size={16} /></Link></div><Testimonials items={stories} /></div><div className="shell student-story-list"><p className="review-note">{stories.length} {String(sections.stories.countNote)}</p></div></section>}
    {sections.callToAction.visible !== false && <CTASection title={String(sections.callToAction.title)} copy={String(sections.callToAction.copy)} button={String(sections.callToAction.button)} href={String(sections.callToAction.href)} />}
    </CmsPageSectionFlow>
  </>;
}
