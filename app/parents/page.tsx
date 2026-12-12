import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import FAQList from "@/components/FAQList";
import CTASection from "@/components/CTASection";
import JsonLd from "@/components/JsonLd";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site } from "@/lib/content";

export const metadata = pageMetadata("Parent Information Centre", "A practical study-abroad information centre for parents covering costs, funding, safety, insurance, student responsibilities and family counselling.", "/parents");

const parentTopics = [
  ["Understand the total commitment", "List tuition, accommodation, day-to-day costs, insurance, travel and one-time setup expenses for the chosen programme."],
  ["Compare tuition and living costs", "Use the institution’s current figures and a city-level budget. Costs differ by provider and living arrangements."],
  ["Organise financial documents", "Keep records genuine and traceable. Prepare a clear explanation of income, savings, loans and other real funding sources."],
  ["Discuss sponsorship and loans", "Confirm who will contribute, how the relationship is documented and what repayment conditions apply."],
  ["Ask about accommodation and safety", "Review official institution housing information and local safety guidance. Availability and arrangements must be confirmed directly."],
  ["Check insurance", "Confirm provider and visa-related insurance requirements for the destination and period of study."],
  ["Understand student responsibilities", "Read the student visa conditions and institution rules from official sources before travel."],
  ["Talk about work conditions", "Work rights depend on current rules and individual conditions. Do not rely on a job to fund a plan unless it is confirmed and lawful."],
  ["Agree on communication", "Set expectations for contact across time zones and identify who to call for urgent support."],
  ["Know where to get help", "Save the school’s emergency contacts, health and safety services, and local emergency numbers before departure."],
];

const faqs = [
  ["What should our family budget include?", "Include tuition, housing, food, local transport, insurance, travel and setup costs, then compare with the school and official financial guidance."],
  ["Can Desire guarantee admission or a visa?", "No. Institutions decide admission and government authorities decide visa applications."],
  ["Can a family member sponsor a student?", "Sponsorship rules and evidence differ by destination and application. Check the current official source and the institution’s instructions."],
  ["Does a scholarship cover the whole cost?", "Awards vary. Confirm what the scholarship covers, how long it lasts and what conditions apply before including it as confirmed funding."],
] as [string, string][];

export default function ParentsPage() {
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Parents", item: `${site.domain}/parents` }])} />
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Parents" }]} /><span className="eyebrow"><i />A guide for families</span><h1>Plan the journey together.</h1><p>Understand the financial, academic and practical questions behind study abroad before your family commits.</p></div><div className="page-hero-aside"><p>Use this centre as a starting point, then confirm costs, visa rules, housing and support directly with official providers.</p><Link className="text-link" href="/appointments">Request family counselling <ArrowRight size={15} /></Link></div></div></section>
    <section className="section shell"><div className="parent-topic-grid">{parentTopics.map(([title, copy], index) => <article className="parent-topic" key={title}><span className="eyebrow"><i />0{index + 1} / Family guide</span><h2>{title}</h2><p>{copy}</p></article>)}</div></section>
    <section className="section section-paper"><div className="shell"><span className="eyebrow"><i />Useful next steps</span><h2>Make the plan together.</h2><div className="parent-link-grid"><Link href="/plan-your-finances">Plan your study finances <ArrowRight size={15} /></Link><Link href="/prepare">Before-departure checklist <ArrowRight size={15} /></Link><Link href="/student-support">Student support journey <ArrowRight size={15} /></Link><Link href="/appointments">Family counselling request <ArrowRight size={15} /></Link></div></div></section>
    <FAQList items={faqs} title="Parents’ questions" />
    <CTASection title="Bring your family’s questions to a conversation." copy="Ask about course research, budget planning and the steps that still need confirmation." button="Request family counselling" />
  </>;
}
