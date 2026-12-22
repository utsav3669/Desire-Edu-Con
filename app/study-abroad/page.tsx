import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import Picture from "@/components/Picture";
import SectionHeading from "@/components/SectionHeading";
import FAQList from "@/components/FAQList";
import CTASection from "@/components/CTASection";
import CmsPageSectionFlow from "@/components/CmsPageSectionFlow";
import JsonLd from "@/components/JsonLd";
import { countries, destinationFAQs, site } from "@/lib/content";
import { breadcrumbSchema, pageMetadata } from "@/lib/metadata";
import { getPublishedRecord, getPublishedRecords } from "@/lib/cms/public";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export const metadata = pageMetadata("Study Abroad Destinations from Nepal", "Compare study options in the USA, UK, Australia, Ireland, Canada and New Zealand. Review courses, universities, application steps and official visa guidance.", "/study-abroad");

export default async function StudyAbroadPage() {
  const [cmsDestinations, pageRecord, cmsFaqs] = await Promise.all([getPublishedRecords("destinations"), getPublishedRecord("pages", "study-abroad"), getPublishedRecords("faqs")]);
  const sections = mergeRoutePageSections("study-abroad", pageRecord?.data?.sections);
  const faqItems: [string, string][] = cmsFaqs === null ? destinationFAQs.map(([question, answer]) => [String(question), String(answer)] as [string, string]) : cmsFaqs.filter((record) => record.data?.category === "General").map((record) => [String(record.data?.question ?? record.title), String(record.data?.answer ?? "")] as [string, string]).filter((item) => item[1].trim());
  const destinations = cmsDestinations === null ? countries : cmsDestinations.map((record) => {
    const fallback = countries.find((item) => item.slug === record.slug);
    const data = record.data ?? {};
    return {
      name: record.title,
      slug: record.slug ?? fallback?.slug ?? "",
      image: typeof data.image === "string" ? data.image : fallback?.image ?? "/images/hero/india-university-campus-poster-960.webp",
      imageAlt: typeof data.imageAlt === "string" ? data.imageAlt : fallback?.imageAlt ?? `Study abroad in ${record.title}`,
      accent: typeof data.accent === "string" ? data.accent : fallback?.accent ?? "Explore study options and official guidance.",
    };
  }).filter((item) => item.slug);
  const listSchema = { "@context": "https://schema.org", "@type": "ItemList", name: "Study destinations supported by Desire Educational Consultancy", itemListElement: destinations.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, url: `${site.domain}/study-abroad/${c.slug}` })) };
  return <>
    <JsonLd data={listSchema} /><JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Study abroad", item: `${site.domain}/study-abroad` }])} />
    <CmsPageSectionFlow sectionKeys={Object.keys(sections).filter((key) => sections[key]?.visible !== false)} order={pageRecord?.data.sectionOrder}>
    {sections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Study abroad" }]} /><span className="eyebrow"><i />{String(sections.hero.eyebrow)}</span><h1>{String(sections.hero.heading)}</h1><p>{String(sections.hero.description)}</p></div><div className="page-hero-aside"><p>{String(sections.hero.aside)}</p></div></div></section>}
    {sections.directory?.visible !== false && <section className="section shell"><div className="country-grid">{destinations.map((country) => <Link className="country-card" href={`/study-abroad/${country.slug}`} key={country.slug}><Picture photo={country.image} alt={country.imageAlt} width={850} /><span className="country-content"><span><h3>{country.name}</h3><span>{country.accent}</span></span><span className="country-arrow"><ArrowUpRight size={18} /></span></span></Link>)}</div></section>}
    {sections.comparison.visible !== false && <section className="section section-paper"><div className="shell"><SectionHeading eyebrow={String(sections.comparison.eyebrow)} title={String(sections.comparison.heading)} copy={String(sections.comparison.description)} /><div className="country-section-grid">{(Array.isArray(sections.comparison.points) ? sections.comparison.points : []).map((item, index) => <article className="country-info-block" key={`${String(item.title)}-${index}`}><span className="eyebrow"><i />{String(index + 1).padStart(2, "0")} / {String(sections.comparison.labelPrefix)}</span><h3>{String(item.title ?? "")}</h3><p>{String(item.text ?? "")}</p></article>)}</div></div></section>}
    {sections.faqs.visible !== false && <FAQList items={faqItems} title={String(sections.faqs.title)} eyebrow={String(sections.faqs.eyebrow)} description={String(sections.faqs.description)} />}
    {sections.callToAction.visible !== false && <CTASection title={String(sections.callToAction.title)} copy={String(sections.callToAction.copy)} button={String(sections.callToAction.button)} href={String(sections.callToAction.href)} />}
    </CmsPageSectionFlow>
  </>;
}
