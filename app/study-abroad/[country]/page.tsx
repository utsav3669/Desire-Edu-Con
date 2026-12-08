import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, BookOpen, GraduationCap, MapPin } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import Picture from "@/components/Picture";
import FAQList from "@/components/FAQList";
import EnquiryForm from "@/components/EnquiryForm";
import CTASection from "@/components/CTASection";
import JsonLd from "@/components/JsonLd";
import { countries, institutions, site } from "@/lib/content";
import { destinationGuides } from "@/lib/guide-content";
import { breadcrumbSchema, pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;
export function generateStaticParams() { return countries.map((country) => ({ country: country.slug })); }
export async function generateMetadata({ params }: { params: { country: string } }) {
  const country = countries.find((item) => item.slug === params.country);
  if (!country) return {};
  return pageMetadata(`Study in ${country.name} from Nepal`, `${country.intro} Explore universities, course areas, application planning and official student visa guidance for ${country.name}.`, `/study-abroad/${country.slug}`, country.image);
}

export default function CountryPage({ params }: { params: { country: string } }) {
  const country = countries.find((item) => item.slug === params.country);
  if (!country) notFound();
  const related = institutions.filter((uni) => uni.slug === country.slug).slice(0,8);
  const faqs = country.faqs as [string,string][];
  const guides = destinationGuides[country.slug] || [];
  const crumbs = [{ label: "Study abroad", href: "/study-abroad" }, { label: country.name }];
  const pageSchema = { "@context": "https://schema.org", "@type": "WebPage", name: `Study in ${country.name} from Nepal`, description: country.intro, url: `${site.domain}/study-abroad/${country.slug}`, dateModified: "2026-12-08", about: { "@type": "Country", name: country.formal }, mainEntity: { "@type": "ItemList", name: `Institutions listed for ${country.name}`, itemListElement: related.map((uni, i) => ({ "@type": "ListItem", position: i + 1, name: uni.name })) } };
  const breadcrumbs = breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Study abroad", item: `${site.domain}/study-abroad` }, { name: country.name, item: `${site.domain}/study-abroad/${country.slug}` }]);
  return <>
    <JsonLd data={pageSchema} /><JsonLd data={breadcrumbs} />
    <section className="country-hero"><Picture photo={country.image} alt={country.imageAlt} width={1800} priority /><div className="shell country-hero-copy"><Breadcrumb items={crumbs} /><span className="eyebrow"><i />Study abroad · {country.flag} {country.short}</span><h1>Study in {country.short === "USA" ? "the USA" : country.name}.</h1><p>{country.accent} {country.intro}</p><div className="country-meta"><span><MapPin size={14} /> {country.city} and beyond</span><span><BookOpen size={14} /> Undergraduate and postgraduate study</span><span><GraduationCap size={14} /> A course-first approach</span></div></div></section>

    <section className="section shell"><div className="country-intro-grid"><div className="country-intro-aside"><span className="eyebrow"><i />Why consider {country.name}</span><strong>{country.accent}</strong><p>{country.system}</p></div><div><h2>Find the learning experience that fits your next step.</h2><p>{country.intro} Compare course structure, entry criteria and the support available at each institution. The same qualification can vary by provider, so start with the course details rather than a general country summary.</p><div className="country-reasons">{country.reasons.map((reason) => <div className="reason-item" key={reason}>{reason}</div>)}</div></div></div></section>

    {guides.length > 0 && <section className="section section-paper"><div className="shell"><div className="section-heading"><div><span className="eyebrow"><i />Explore by topic</span><h2>Guidance for each stage.</h2><p>Open a focused page for study levels, courses, finances, applications and arrival preparation.</p></div><div className="section-heading-action"><Link className="text-link" href="/plan-your-finances">Financial planning hub <ArrowUpRight size={16} /></Link></div></div><div className="destination-topic-grid">{guides.map((guide) => <Link className="destination-topic-card" key={guide.slug} href={`/study-abroad/${country.slug}/${guide.slug}`}><span className="eyebrow"><i />{guide.eyebrow}</span><h3>{guide.title}</h3><p>{guide.intro}</p><span className="text-link">Open guide <ArrowUpRight size={14} /></span></Link>)}</div></div></section>}

    <section className="section section-paper"><div className="shell"><div className="country-section-grid">
      <article className="country-info-block"><span className="eyebrow"><i />01 / Courses</span><h3>Popular study areas</h3><p>These fields appear in current destination guidance and are a useful starting point. Course availability and prerequisites depend on the provider.</p><div className="course-chips">{country.courses.map((course) => <span className="course-chip" key={course}>{course}</span>)}</div></article>
      <article className="country-info-block"><span className="eyebrow"><i />02 / Study levels</span><h3>Undergraduate opportunities</h3><p>Students can compare bachelor’s degrees, foundation or pathway options and other first-degree routes. Entry depends on the institution’s assessment of previous study and course-specific criteria.</p><h3 style={{ marginTop: 24 }}>Postgraduate opportunities</h3><p>Master’s and research programs have their own prerequisites, which may include a relevant degree, academic references, a portfolio or professional experience.</p></article>
      <article className="country-info-block"><span className="eyebrow"><i />03 / Admission</span><h3>Requirements and English evidence</h3><p>Universities set academic entry requirements by course. English evidence can include IELTS, PTE Academic, TOEFL or another accepted test, but the accepted test and score are institution-specific.</p><p>Some applicants may qualify for a test waiver or an alternative pathway. Confirm directly with the institution; do not assume a waiver applies to your course or visa.</p></article>
      <article className="country-info-block"><span className="eyebrow"><i />04 / Scholarships</span><h3>Funding opportunities</h3><p>Check institutional scholarship pages, government awards and any external funding opportunities. Read who can apply, what costs are covered, the deadline and renewal conditions.</p><p>Scholarships are competitive and cannot be treated as confirmed funding until an award is formally offered.</p></article>
      <article className="country-info-block"><span className="eyebrow"><i />05 / Budget</span><h3>Tuition and living-cost guidance</h3><p>Build a course-specific budget from the provider’s current fee page and local living-cost information. Include accommodation, food, transport, books, health cover and travel.</p><p>Costs differ by institution, program and location. Current visa financial evidence rules should be checked on the official immigration page linked below.</p></article>
      <article className="country-info-block"><span className="eyebrow"><i />06 / Documents</span><h3>Application documents</h3><p>Common starting items include identity details, academic certificates and transcripts, English results if required, references and a personal statement. Some programs need a portfolio, CV, interview or additional evidence.</p><p>Use each institution’s checklist and the current government checklist for your case.</p></article>
    </div>
    <div className="official-panel"><div><h3>Continue with official information</h3><p>{country.visaSummary} Visa requirements can change. This page is general study planning information, not immigration advice or a prediction of an application outcome.</p></div><div className="official-links"><a className="button button-outline" href={country.officialStudy} target="_blank" rel="noreferrer">{country.officialStudyLabel} <ArrowUpRight size={16} /></a><a className="button button-primary" href={country.officialVisa} target="_blank" rel="noreferrer">{country.officialLabel} <ArrowUpRight size={16} /></a></div></div>
    <p className="review-note">Reviewed 8 December 2026. Check linked official guidance before acting; costs, documentation, eligibility and visa rules can change.</p>
    </div></section>

    <section className="section shell"><div className="section-heading"><div><span className="eyebrow"><i />Institution research</span><h2>Institutions listed for {country.name}.</h2><p>These institutions appear in public listings on the current Desire website. Their inclusion here does not confirm a recruitment or admission partnership.</p></div><div className="section-heading-action"><Link className="text-link" href={`/universities?country=${encodeURIComponent(country.short)}`}>View full directory <ArrowUpRight size={16} /></Link></div></div><div className="related-list">{related.map((uni) => <Link key={uni.name} href={`/universities?country=${encodeURIComponent(country.short)}&q=${encodeURIComponent(uni.name)}`}>{uni.name}</Link>)}</div></section>

    <FAQList items={faqs} title={`Study in ${country.name}: common questions`} />
    <section className="form-section"><div className="shell form-layout"><div className="form-intro"><span className="eyebrow"><i />Plan your application</span><h2>Explore study in {country.name}.</h2><p>Share your contact details, study level and intended intake. Your device prepares an email draft; you review and send it to complete the enquiry.</p><p className="review-note">Admission, scholarship and visa decisions are made by the relevant institution or authority.</p></div><EnquiryForm destination={country.name} /></div></section>
    <CTASection title={`Start planning for ${country.name}.`} copy="A short conversation can help you decide which question to answer first." button="Book a free consultation" />
  </>;
}
