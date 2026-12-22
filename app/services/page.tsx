import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import Picture from "@/components/Picture";
import SectionHeading from "@/components/SectionHeading";
import CTASection from "@/components/CTASection";
import CmsPageSectionFlow from "@/components/CmsPageSectionFlow";
import { services } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { getPublishedRecord, getPublishedRecords } from "@/lib/cms/public";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export const metadata = pageMetadata("Study Abroad Services", "Explore admission counselling, test preparation, scholarship guidance, application assistance, education loan planning and Australian OSHC support.", "/services");

export default async function ServicesPage() {
  const [cmsServices, pageRecord] = await Promise.all([getPublishedRecords("services"), getPublishedRecord("pages", "services")]);
  const sections = mergeRoutePageSections("services", pageRecord?.data?.sections);
  const serviceList = cmsServices === null ? services : cmsServices.map((record) => ({ ...(record.data as typeof services[number]), name: record.title, slug: record.slug ?? "", intro: String(record.data?.intro ?? ""), homepageVisible: record.data?.homepageVisible !== false }));
  return <CmsPageSectionFlow sectionKeys={Object.keys(sections).filter((key) => sections[key]?.visible !== false)} order={pageRecord?.data.sectionOrder}>
    {sections.hero.visible !== false && <section className="page-hero services-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Services" }]} /><span className="eyebrow"><i />{String(sections.hero.eyebrow)}</span><h1>{String(sections.hero.heading)}</h1><p>{String(sections.hero.description)}</p></div><div className="page-hero-aside"><p>{String(sections.hero.aside)}</p></div></div></section>}
    {sections.introduction.visible !== false && <section className="section shell services-intro"><div className="intro-grid"><div className="intro-copy"><span className="eyebrow"><i />{String(sections.introduction.eyebrow)}</span><h2>{String(sections.introduction.heading)}</h2>{(Array.isArray(sections.introduction.paragraphs) ? sections.introduction.paragraphs : []).map((paragraph, index) => <p key={index}>{String(paragraph)}</p>)}<Link className="button button-primary" href={typeof sections.introduction.buttonUrl === "string" && sections.introduction.buttonUrl.startsWith("/") ? sections.introduction.buttonUrl : "/contact"}>{String(sections.introduction.buttonLabel)} <ArrowUpRight size={16} /></Link></div><figure className="intro-image"><Picture photo={String(sections.introduction.image)} alt={String(sections.introduction.imageAlt)} width={900} /><span className="image-caption">{String(sections.introduction.imageCaption)}</span></figure></div></section>}
    {sections.directory.visible !== false && <section className="section section-paper services-list-section"><div className="shell"><SectionHeading eyebrow={String(sections.directory.eyebrow)} title={String(sections.directory.heading)} copy={String(sections.directory.description)} /><div className="service-list">{serviceList.map((service, i) => <Link className="service-row" href={`/services/${service.slug}`} key={service.slug}><span className="service-number">{String(i + 1).padStart(2, "0")}</span><span><h3>{service.name}</h3><p>{service.intro}</p></span><ArrowUpRight size={19} /></Link>)}{!serviceList.length && <p>No services are currently published. Contact Desire for current guidance.</p>}</div></div></section>}
    {sections.process.visible !== false && <section className="section shell services-process-section"><SectionHeading eyebrow={String(sections.process.eyebrow)} title={String(sections.process.heading)} copy={String(sections.process.description)} /><div className="process-grid">{(Array.isArray(sections.process.steps) ? sections.process.steps : []).map((step, index) => <div className="process-step" key={`${String(step)}-${index}`}><b>{String(index + 1).padStart(2, "0")}</b><span>{String(step)}</span></div>)}</div></section>}
    {sections.callToAction.visible !== false && <CTASection title={String(sections.callToAction.title)} copy={String(sections.callToAction.copy)} button={String(sections.callToAction.button)} href={String(sections.callToAction.href)} />}
  </CmsPageSectionFlow>;
}
