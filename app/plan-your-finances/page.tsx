import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import SectionHeading from "@/components/SectionHeading";
import CTASection from "@/components/CTASection";
import JsonLd from "@/components/JsonLd";
import { financeSections } from "@/lib/guide-content";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site } from "@/lib/content";

export const metadata = pageMetadata("Plan Your Study Finances", "A practical study budget, financial readiness check and document guidance for students and families planning study abroad.", "/plan-your-finances");

export default function FinanceHubPage() {
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Plan your finances", item: `${site.domain}/plan-your-finances` }])} />
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Plan your finances" }]} /><span className="eyebrow"><i />A clearer picture before you commit</span><h1>Plan your study finances.</h1><p>Bring tuition, living costs, travel and funding evidence into one practical plan. Use verified figures from your institution and official guidance.</p></div><div className="page-hero-aside"><p>All tools are frontend planning aids. They do not assess visa eligibility, store personal data or replace official requirements.</p></div></div></section>
    <section className="section shell"><SectionHeading eyebrow="Choose a next step" title="Build a plan you can explain." copy="Start with an estimate, review the records behind your funding, and confirm destination requirements from official sources." /><div className="finance-hub-grid">{financeSections.map((item, index) => <Link className="finance-hub-card" href={`/plan-your-finances/${item.slug}`} key={item.slug}><span className="finance-hub-number">0{index + 1}</span><div><h2>{item.title}</h2><p>{item.description}</p><span className="text-link">Explore this guide <ArrowRight size={15} /></span></div><ArrowUpRight className="finance-card-arrow" size={18} /></Link>)}</div></section>
    <section className="section section-paper"><div className="shell finance-hub-callout"><div><span className="eyebrow"><i />Keep your records truthful</span><h2>Good planning starts with the real source of funds.</h2><p>Desire does not recommend fabricated income, artificial bank balances, temporary borrowed funds or misleading financial documents. If a record is difficult to explain, ask how to document it accurately.</p></div><Link className="button button-primary" href="/appointments">Talk through your plan <ArrowRight size={16} /></Link></div></section>
    <CTASection title="Make your next decision with more clarity." copy="A counsellor can help you organise questions and identify which figures still need confirmation." button="Request a counselling time" />
  </>;
}
