import Breadcrumb from "@/components/Breadcrumb";
import FAQList from "@/components/FAQList";
import CTASection from "@/components/CTASection";
import JsonLd from "@/components/JsonLd";
import { destinationFAQs, site } from "@/lib/content";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";

export const metadata = pageMetadata("Frequently Asked Questions", "Answers to common questions about study abroad counselling, course research, applications, financial planning and visa decisions.", "/faqs");

const faqs = [...destinationFAQs,
  ["Can Desire guarantee university admission?", "No. Each education provider makes its own admission decisions. Desire can help you understand published requirements and organise an application."],
  ["Does this website save my enquiry?", "No. The initial enquiry opens an email draft on your device. You review and send it; the website does not store the details."],
  ["Are calculator results official cost quotes?", "No. The calculator totals the values you enter and can convert currencies only when you enter a verified rate and effective date."],
  ["Can Desire guarantee a visa?", "No. Visa decisions are made by the relevant government authority. Use its current official guidance."],
] as [string, string][];

export default function FAQsPage() {
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "FAQs", item: `${site.domain}/faqs` }])} />
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "FAQs" }]} /><span className="eyebrow"><i />Useful answers</span><h1>Frequently asked questions.</h1><p>Clear answers to the questions students and families often raise while planning study abroad.</p></div><div className="page-hero-aside"><p>Requirements, costs, deadlines and visa rules can change. Follow official sources before applying.</p></div></div></section>
    <FAQList items={faqs} title="Study abroad questions" />
    <CTASection title="Still have a question?" copy="Bring it to a counselling conversation and we can help identify the next source to check." button="Contact Desire" />
  </>;
}
