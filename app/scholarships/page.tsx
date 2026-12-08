import { ArrowRight } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import { ScholarshipExplorer } from "@/components/ScholarshipExplorer";
import CTASection from "@/components/CTASection";
import JsonLd from "@/components/JsonLd";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site } from "@/lib/content";

export const metadata = pageMetadata("Scholarship Opportunities", "Explore scholarship search filters and learn how to verify eligibility, award terms and deadlines through official sources.", "/scholarships");

export default function ScholarshipPage() {
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Scholarships", item: `${site.domain}/scholarships` }])} />
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Scholarships" }]} /><span className="eyebrow"><i />Funding discovery</span><h1>Search scholarship opportunities.</h1><p>Use eligibility, course fit and timing to decide which funding options are worth researching.</p></div><div className="page-hero-aside"><p>The starter listings are linked to official institution pages. Confirm availability, eligibility, amounts and deadlines for your chosen intake.</p></div></div></section>
    <section className="section shell"><ScholarshipExplorer /></section>
    <section className="section section-paper"><div className="shell"><span className="eyebrow"><i />Verify before relying on an award</span><h2>Questions to check for every opportunity</h2><div className="country-section-grid">{["Who is eligible by nationality, study level and subject?", "What does the award cover and for how long?", "Is a separate application required?", "What is the current deadline and renewal rule?"].map((item, index) => <article className="country-info-block" key={item}><span className="eyebrow"><i />0{index + 1}</span><h3>{item}</h3><p>Use the institution or official scholarship administrator as the source of truth.</p></article>)}</div><p><a className="text-link" href="https://educationusa.state.gov/your-5-steps-us-study/finance-your-studies" target="_blank" rel="noreferrer">EducationUSA: funding study in the U.S. <ArrowRight size={15} /></a></p></div></section>
    <CTASection title="Include scholarships in a realistic budget." copy="Treat an award as confirmed only when the institution has issued its decision in writing." button="Plan your study finances" />
  </>;
}
