import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import CTASection from "@/components/CTASection";
import JsonLd from "@/components/JsonLd";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site } from "@/lib/content";

export const metadata = pageMetadata("Prepare for Your Journey", "A practical pre-departure centre for students preparing documents, travel, health, accommodation and the first days abroad.", "/prepare");

const topics = ["Passport and visa documents", "Offer, tuition and enrolment records", "Travel plans and arrival contacts", "Accommodation details", "Health, medication and insurance", "Banking and access to funds", "Phone, SIM and communication", "Packing and destination entry rules", "Food, plant and animal declarations", "Local transport planning", "Emergency contacts and safety", "First-week checklist and orientation"];
const handbooks = ["New Zealand pre-departure handbook", "USA pre-departure handbook", "Financial documents checklist", "Student travel checklist", "Parent and family checklist"];

export default function PreparePage() {
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Prepare for your journey", item: `${site.domain}/prepare` }])} />
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Prepare for your journey" }]} /><span className="eyebrow"><i />The weeks before departure</span><h1>Prepare with a clear checklist.</h1><p>Use one place to organise travel, documents, health, provider instructions and practical first-week details.</p></div><div className="page-hero-aside"><p>Guidance on this page is a planning aid. Confirm entry, customs and visa details with official sources and your institution.</p></div></div></section>
    <section className="section shell"><div className="prep-topic-grid">{topics.map((topic, index) => <article className="prep-topic" key={topic}><span className="prep-topic-index">{String(index + 1).padStart(2, "0")}</span><h2>{topic}</h2><p>Check the current destination and institution instructions, then keep a copy with your travel plan.</p></article>)}</div></section>
    <section className="section section-paper"><div className="shell"><div className="resource-heading"><div><span className="eyebrow"><i />Student handbooks</span><h2>Downloadable resources.</h2><p>These five PDF resources are listed for the future resource library. The final files need counsellor review before download actions can be published.</p></div></div><div className="handbook-grid">{handbooks.map((title) => <article className="handbook-card" key={title}><FileText size={22} /><div><span className="eyebrow"><i />PDF resource · in preparation</span><h3>{title}</h3><p>Content and review date are being prepared from current official guidance.</p><button type="button" disabled aria-disabled="true">Download not available yet</button></div></article>)}</div></div></section>
    <section className="section shell prep-next-links"><Link href="/study-abroad/new-zealand/pre-departure">New Zealand checklist <ArrowRight size={15} /></Link><Link href="/study-abroad/usa/pre-departure">USA checklist <ArrowRight size={15} /></Link><Link href="/arrival">Arrival guides <ArrowRight size={15} /></Link></section>
    <CTASection title="Need to check a detail before travelling?" copy="Review your institution instructions and official entry guidance before departure." button="Contact the Desire team" />
  </>;
}
