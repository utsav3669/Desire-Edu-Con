import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import FAQList from "@/components/FAQList";
import CTASection from "@/components/CTASection";
import JsonLd from "@/components/JsonLd";
import { FinancialReadinessAssessment, StudyCostCalculator } from "@/components/InteractiveTools";
import { financeDocumentTopics, financeSections } from "@/lib/guide-content";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site } from "@/lib/content";

const pageCopy: Record<string, { intro: string; sections: { title: string; body: string; bullets?: string[] }[]; links: { label: string; href: string }[] }> = {
  "financial-documents": {
    intro: "Organise financial evidence into a clear, truthful record of where the funds come from, who controls them and how they can support study.",
    sections: [
      { title: "A consistent way to organise evidence", body: "Each topic below follows the same practical checklist. Exact requirements vary by institution and destination, so use this as a planning guide and confirm the current official list.", bullets: ["What the document shows", "Why it may matter", "What to collect", "How to organise it", "Common issues to avoid", "When to ask a counsellor"] },
    ], links: [{ label: "New Zealand: student fund requirements", href: "https://www.immigration.govt.nz/process-to-apply/applying-for-a-visa/providing-evidence-and-documents-to-support-your-visa-application/student-fund-requirements/" }, { label: "USA: student visa guidance", href: "https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html" }],
  },
  "sponsor-and-family-income": {
    intro: "If a parent, sibling or another family member may support study, explain the relationship, the genuine source of funds and how support will be provided. Rules differ by destination and application type.",
    sections: [
      { title: "Build a sponsor record", body: "Keep relationship evidence, sponsor identity information requested by the institution or authority, income records, bank evidence and a short explanation of the planned contribution." },
      { title: "Combine sources carefully", body: "When funding comes from more than one person or source, label each contribution and show a clear trail. Ask the receiving institution which records it needs before making a transfer." },
      { title: "Use current destination guidance", body: "Do not assume that every relative can sponsor every application. Confirm acceptable sponsor rules and evidence from the relevant official source." },
    ], links: [{ label: "Immigration New Zealand: student fund requirements", href: "https://www.immigration.govt.nz/process-to-apply/applying-for-a-visa/providing-evidence-and-documents-to-support-your-visa-application/student-fund-requirements/" }, { label: "U.S. Department of State: student visa documents", href: "https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html" }],
  },
  "new-zealand-finances": {
    intro: "Immigration New Zealand’s student fund guidance explains living-cost evidence, tuition evidence and source-of-funds records. The official page is the source of truth; check it again before applying.",
    sections: [
      { title: "Living costs and funds evidence", body: "As reviewed on 8 December 2026, INZ’s current public page lists NZD 20,000 per year (or NZD 1,667 per month for study shorter than a year) for tertiary, English-language and other non-compulsory study. The page describes different figures for school-age compulsory education and notes that prepaid accommodation can affect the evidence needed. Recheck the live page for your case." },
      { title: "Tuition, travel and insurance", body: "Living-cost funds are separate from tuition. Check what tuition has been paid or must be shown, how you will leave New Zealand at the end of your stay, and the insurance conditions that apply to your provider and visa." },
      { title: "Sponsor and source records", body: "INZ may ask for evidence of the source of funds, such as records that explain large deposits, recent accounts, income or loans. Submit genuine records and follow the document instructions for your circumstances." },
    ], links: [{ label: "INZ student fund requirements", href: "https://www.immigration.govt.nz/process-to-apply/applying-for-a-visa/providing-evidence-and-documents-to-support-your-visa-application/student-fund-requirements/" }, { label: "INZ fee-paying student visa", href: "https://www.immigration.govt.nz/visas/fee-paying-student-visa/" }],
  },
  "usa-finances": {
    intro: "For U.S. study, use the institution’s current cost estimate and ask its international student office what sponsor evidence it needs before it issues the Form I-20.",
    sections: [
      { title: "Start with the school’s estimate", body: "Costs vary by institution, location, programme and student. The school’s Form I-20 estimate is the relevant reference for its student record; this site does not set a nationwide amount." },
      { title: "Explain sponsor funding", body: "Organise genuine records that show how educational, living and travel costs can be paid. The school and consular officer may request different documents for the case." },
      { title: "Check official visa guidance", body: "The U.S. Department of State lists examples of supporting evidence it may request, including how educational, living and travel costs will be paid. Follow the instructions for the place where you apply." },
    ], links: [{ label: "U.S. Department of State: student visa", href: "https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html" }, { label: "Study in the States: Form I-20", href: "https://studyinthestates.dhs.gov/students/prepare/students-and-the-form-i-20" }],
  },
};

export function generateStaticParams() { return financeSections.map(({ slug }) => ({ topic: slug })); }
export async function generateMetadata({ params }: { params: { topic: string } }) {
  const page = financeSections.find(({ slug }) => slug === params.topic);
  if (!page) return {};
  return pageMetadata(page.title, page.description, `/plan-your-finances/${page.slug}`);
}

export default function FinanceTopicPage({ params }: { params: { topic: string } }) {
  const page = financeSections.find(({ slug }) => slug === params.topic);
  if (!page) notFound();
  const copy = pageCopy[page.slug];
  const schema = breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Plan your finances", item: `${site.domain}/plan-your-finances` }, { name: page.title, item: `${site.domain}/plan-your-finances/${page.slug}` }]);
  return <>
    <JsonLd data={schema} />
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Plan your finances", href: "/plan-your-finances" }, { label: page.title }]} /><span className="eyebrow"><i />Financial planning</span><h1>{page.title}.</h1><p>{copy?.intro || page.description}</p></div><div className="page-hero-aside"><p>Information checked 8 December 2026. Destination requirements can change; follow the official source before applying.</p></div></div></section>
    <section className="section shell finance-topic-content">
      {page.slug === "study-cost-calculator" && <StudyCostCalculator />}
      {page.slug === "financial-readiness" && <FinancialReadinessAssessment />}
      {page.slug === "financial-documents" && <div className="document-topic-grid">{financeDocumentTopics.map(([title, body]) => <article className="document-topic" key={title}><span className="eyebrow"><i />Evidence guide</span><h2>{title}</h2><p><strong>What it is and why it may matter.</strong> {body}</p><div><strong>Collect and organise</strong><p>Keep the original record, confirm names and dates match, and file it beside a short note explaining what it shows. Use the checklist requested by the institution or authority.</p></div><div><strong>Common mistake</strong><p>Do not alter a document or present an estimate as confirmed evidence. Ask a counsellor if the record is incomplete or difficult to explain.</p></div><p><Link className="text-link" href="/appointments">Discuss this document <ArrowRight size={15} /></Link></p></article>)}</div>}
      {copy && <div className="finance-reading-content">{copy.sections.map((section) => <article className="finance-reading-block" key={section.title}><span className="eyebrow"><i />Planning guide</span><h2>{section.title}</h2><p>{section.body}</p>{section.bullets && <ul>{section.bullets.map((item) => <li key={item}>{item}</li>)}</ul>}</article>)}<div className="finance-official-links"><h2>Official sources</h2>{copy.links.map((link) => <a key={link.href} href={link.href} target="_blank" rel="noreferrer">{link.label} <ArrowRight size={15} /></a>)}</div></div>}
    </section>
    {page.slug === "financial-documents" && <section className="section section-paper"><div className="shell finance-warning"><span className="eyebrow"><i />Important</span><h2>Never fabricate or temporarily borrow funds to create a misleading balance.</h2><p>Show a genuine, traceable funding plan. If you are unsure what a record means, ask for help before changing or submitting it.</p><div className="finance-official-links">{(copy?.links || []).map((link) => <a key={link.href} href={link.href} target="_blank" rel="noreferrer">{link.label} <ArrowRight size={15} /></a>)}</div></div></section>}
    {page.slug === "sponsor-and-family-income" && <section className="section section-paper"><div className="shell"><h2>Questions to discuss with your family</h2><div className="country-section-grid">{["Who is contributing and how are you related?", "Where did each funding source come from?", "Which records explain income and regular commitments?", "Is any amount repayable or time-limited?"].map((item, index) => <article className="country-info-block" key={item}><span className="eyebrow"><i />0{index + 1}</span><h3>{item}</h3><p>Write down the answer accurately and confirm which evidence the institution or authority requests.</p></article>)}</div></div></section>}
    <FAQList items={[["Does this page decide if I qualify for a visa?", "No. This is general financial planning information. Only the relevant authority decides an application."], ["Are costs and rules guaranteed to stay current?", "No. Costs and rules change. Follow the official source linked on this page and confirm details for your programme and situation."], ["Are my calculator or assessment answers saved?", "No. These tools run in your browser and do not send or save your answers."]] as [string, string][]} title="Financial planning questions" />
    <CTASection title="Want to review your documents together?" copy="Bring questions about the records and sources that still need clarification." button="Choose a counselling time" />
  </>;
}
