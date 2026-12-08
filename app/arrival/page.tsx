import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import JsonLd from "@/components/JsonLd";
import CTASection from "@/components/CTASection";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site } from "@/lib/content";

export const metadata = pageMetadata("Arrival and Settlement Guides", "Country-specific guidance for the first days in New Zealand or the United States, with links to official travel and student sources.", "/arrival");

const countryGuides = [
  { country: "New Zealand", slug: "new-zealand", points: ["Complete the New Zealand Traveller Declaration for each traveller", "Check customs and biosecurity requirements before packing", "Confirm provider check-in and enrolment steps", "Arrange transport, phone access, banking and healthcare", "Keep your first-week contacts and accommodation details accessible"], links: [{ label: "New Zealand Traveller Declaration", href: "https://www.travellerdeclaration.govt.nz/" }, { label: "Customs: arriving in New Zealand", href: "https://www.customs.govt.nz/personal/travel-to-and-from-new-zealand/arriving-in-new-zealand/" }] },
  { country: "United States", slug: "usa", points: ["Carry the documents required by your school and official guidance", "Follow the school’s arrival reporting and check-in instructions", "Contact the designated school official with status questions", "Arrange banking, local transport, phone service and healthcare", "Save campus safety and emergency contacts before orientation"], links: [{ label: "Study in the States: student resources", href: "https://studyinthestates.dhs.gov/students" }, { label: "U.S. Department of State: student visa", href: "https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html" }] },
];

export default function ArrivalPage() {
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Arrival", item: `${site.domain}/arrival` }])} />
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Arrival and settlement" }]} /><span className="eyebrow"><i />Your first days abroad</span><h1>Arrive prepared. Settle one step at a time.</h1><p>Country-specific first-week checklists help students and families know what to confirm before and after travel.</p></div><div className="page-hero-aside"><p>Read live official travel instructions and your institution’s guidance. This page does not promise airport pickup, housing or employment.</p></div></div></section>
    <section className="section shell arrival-country-grid">{countryGuides.map((guide) => <article className="arrival-country-card" key={guide.slug}><span className="eyebrow"><i />{guide.country}</span><h2>{guide.country}: first-week checklist</h2><ul>{guide.points.map((item) => <li key={item}><CheckCircle2 size={16} />{item}</li>)}</ul><div className="arrival-links">{guide.links.map((link) => <a href={link.href} target="_blank" rel="noreferrer" key={link.href}>{link.label}<ArrowRight size={15} /></a>)}<Link href={`/study-abroad/${guide.slug}/${guide.slug === "new-zealand" ? "arrival-settlement" : "arrival-and-support"}`}>Open the detailed guide <ArrowRight size={15} /></Link></div></article>)}</section>
    <CTASection title="Questions about preparing for arrival?" copy="Ask the institution about its check-in process and contact Desire for non-urgent study planning questions." button="Contact Desire" />
  </>;
}
