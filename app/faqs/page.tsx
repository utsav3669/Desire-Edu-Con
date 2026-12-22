import Breadcrumb from "@/components/Breadcrumb";
import FAQList from "@/components/FAQList";
import CmsPageSectionFlow from "@/components/CmsPageSectionFlow";
import CTASection from "@/components/CTASection";
import JsonLd from "@/components/JsonLd";
import { destinationFAQs, site } from "@/lib/content";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { getPublishedRecord, getPublishedRecords } from "@/lib/cms/public";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export const metadata = pageMetadata("Frequently Asked Questions", "Answers to common questions about study abroad counselling, course research, applications, financial planning and visa decisions.", "/faqs");

const faqs = [...destinationFAQs,
  ["Can Desire guarantee university admission?", "No. Each education provider makes its own admission decisions. Desire can help you understand published requirements and organise an application."],
  ["Does this website save my enquiry?", "No. The initial enquiry opens an email draft on your device. You review and send it; the website does not store the details."],
  ["Are calculator results official cost quotes?", "No. The calculator totals the values you enter and can convert currencies only when you enter a verified rate and effective date."],
  ["Can Desire guarantee a visa?", "No. Visa decisions are made by the relevant government authority. Use its current official guidance."],
] as [string, string][];

export default async function FAQsPage() {
  const [cmsFaqs, pageRecord] = await Promise.all([getPublishedRecords("faqs"), getPublishedRecord("pages", "faqs")]);
  const sections = mergeRoutePageSections("faqs", pageRecord?.data?.sections);
  const faqs = cmsFaqs === null ? [...destinationFAQs,
    ["Can Desire guarantee university admission?", "No. Each education provider makes its own admission decisions. Desire can help you understand published requirements and organise an application."],
    ["Does this website save my enquiry?", "No. The initial enquiry opens an email draft on your device. You review and send it; the website does not store the details."],
    ["Are calculator results official cost quotes?", "No. The calculator totals the values you enter and can convert currencies only when you enter a verified rate and effective date."],
    ["Can Desire guarantee a visa?", "No. Visa decisions are made by the relevant government authority. Use its current official guidance."],
  ] as [string, string][] : cmsFaqs.map((record) => {
    const data = record.data ?? {};
    return [String(data.question ?? record.title), String(data.answer ?? "")];
  }).filter(([, answer]) => answer.trim()) as [string, string][];
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "FAQs", item: `${site.domain}/faqs` }])} />
    <CmsPageSectionFlow sectionKeys={Object.keys(sections).filter((key) => sections[key]?.visible !== false)} order={pageRecord?.data.sectionOrder}>
    {sections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "FAQs" }]} /><span className="eyebrow"><i />{String(sections.hero.eyebrow)}</span><h1>{String(sections.hero.heading)}</h1><p>{String(sections.hero.description)}</p></div><div className="page-hero-aside"><p>{String(sections.hero.aside)}</p></div></div></section>}
    {sections.list.visible !== false && <FAQList items={faqs} title={String(sections.list.title)} eyebrow={String(sections.list.eyebrow)} description={String(sections.list.description)} />}
    {sections.callToAction.visible !== false && <CTASection title={String(sections.callToAction.title)} copy={String(sections.callToAction.copy)} button={String(sections.callToAction.button)} href={String(sections.callToAction.href)} />}
    </CmsPageSectionFlow>
  </>;
}
