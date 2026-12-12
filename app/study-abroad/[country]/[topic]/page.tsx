import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ExternalLink } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import FAQList from "@/components/FAQList";
import CTASection from "@/components/CTASection";
import JsonLd from "@/components/JsonLd";
import { countries, site } from "@/lib/content";
import { destinationGuides, getDestinationGuide } from "@/lib/guide-content";
import { breadcrumbSchema, pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.entries(destinationGuides).flatMap(([country, guides]) => guides.map(({ slug }) => ({ country, topic: slug })));
}

export async function generateMetadata({ params }: { params: { country: string; topic: string } }) {
  const country = countries.find(({ slug }) => slug === params.country);
  const guide = getDestinationGuide(params.country, params.topic);
  if (!country || !guide) return {};
  return pageMetadata(`${guide.title} | ${country.name}`, guide.intro, `/study-abroad/${country.slug}/${guide.slug}`, country.image);
}

export default function DestinationGuidePage({ params }: { params: { country: string; topic: string } }) {
  const country = countries.find(({ slug }) => slug === params.country);
  const guide = getDestinationGuide(params.country, params.topic);
  if (!country || !guide) notFound();
  const related = destinationGuides[country.slug] || [];
  const breadcrumbs = breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Study abroad", item: `${site.domain}/study-abroad` }, { name: country.name, item: `${site.domain}/study-abroad/${country.slug}` }, { name: guide.title, item: `${site.domain}/study-abroad/${country.slug}/${guide.slug}` }]);
  return <>
    <JsonLd data={breadcrumbs} />
    <section className={`page-hero${guide.landing ? " destination-landing-hero" : ""}`}><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Study abroad", href: "/study-abroad" }, { label: country.name, href: `/study-abroad/${country.slug}` }, { label: guide.title }]} /><span className="eyebrow"><i />{guide.eyebrow} · {country.name}</span><h1>{guide.title}.</h1><p>{guide.intro}</p></div><div className="page-hero-aside"><p>Last reviewed 8 December 2026. Rules and course details can change; confirm the latest information with the linked institution or official authority.</p><Link className="text-link" href="/appointments">Talk with a counsellor <ArrowRight size={15} /></Link></div></div></section>
    <section className="section shell destination-guide-layout"><main className="destination-guide-main"><div className="guide-block-grid">{guide.blocks.map((block, index) => <article className={`guide-block guide-block-${index + 1}`} key={block.heading}><span className="eyebrow"><i />{String(index + 1).padStart(2, "0")} / {guide.eyebrow}</span><h2>{block.heading}</h2><p>{block.body}</p>{block.bullets && <ul>{block.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}</article>)}</div>
      <div className="official-source-panel"><div><span className="eyebrow"><i />Go to the source</span><h2>Check current official information.</h2><p>Use the provider and government pages directly when you make an application decision.</p></div><div className="official-source-links">{guide.officialLinks.map((link) => <a key={link.href} href={link.href} target="_blank" rel="noreferrer">{link.label}<ExternalLink size={15} /></a>)}</div></div>
      {guide.slug === "financial-documentation" && <div className="finance-warning destination-warning"><span className="eyebrow"><i />Financial evidence</span><h2>Use genuine funds and records.</h2><p>Desire does not recommend fabricated income, artificial bank balances, temporary borrowed funds or misleading financial documents.</p></div>}
      {guide.slug === "arrival-settlement" && <div className="guide-checklist"><span className="eyebrow"><i />First-week checklist</span><h2>Confirm each step with your provider.</h2><ul>{["Complete the required traveller declaration", "Follow customs and biosecurity instructions", "Attend provider check-in and complete enrolment", "Confirm transport, phone access and banking options", "Keep accommodation and emergency contacts available"].map((item) => <li key={item}>{item}</li>)}</ul></div>}
      {guide.slug === "arrival-and-support" && <div className="guide-checklist"><span className="eyebrow"><i />First-week checklist</span><h2>Keep your school’s instructions close.</h2><ul>{["Follow the institution’s arrival and reporting instructions", "Check in with the designated school official", "Confirm class registration and orientation", "Arrange local transport, phone, banking and healthcare", "Save emergency and campus support contacts"].map((item) => <li key={item}>{item}</li>)}</ul></div>}
      {guide.landing && <div className="destination-landing-cta"><span className="eyebrow"><i />A focused next step</span><h2>Compare options with your own study goals in mind.</h2><p>Bring your academic history, the subject you want to explore and the funding questions your family is considering.</p><Link className="button button-primary" href="/contact">Request free counselling <ArrowRight size={16} /></Link></div>}
    </main><aside className="destination-guide-aside"><span className="eyebrow"><i />Explore {country.name}</span><h2>Related guides</h2><nav>{related.filter((item) => item.slug !== guide.slug).slice(0, 10).map((item) => <Link href={`/study-abroad/${country.slug}/${item.slug}`} key={item.slug}>{item.title}<ArrowRight size={14} /></Link>)}</nav><p>Course, fee and immigration details vary. Verify them at the official source before applying.</p></aside></section>
    {guide.slug === "student-visa" || guide.slug === "f1-visa" ? <FAQList items={[["Can Desire guarantee my visa outcome?", "No. Visa decisions are made by the relevant immigration authority. No consultancy can guarantee approval."], ["Where should I confirm current requirements?", `Use the official ${country.name} government source linked on this page. Check again before submitting your application.`], ["Can the rules change after I start studying?", "Yes. Immigration and travel guidance can change. Recheck official information when planning your next step."]] as [string, string][]} title="Student visa questions" /> : null}
    <CTASection title={`Plan your next step for ${country.name}.`} copy="Bring your shortlist and the details that still need official confirmation." button="Book a counselling conversation" />
  </>;
}
