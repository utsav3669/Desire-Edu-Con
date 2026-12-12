import Breadcrumb from "@/components/Breadcrumb";
import Link from "next/link";
import UniversityDirectory from "@/components/UniversityDirectory";
import CTASection from "@/components/CTASection";
import JsonLd from "@/components/JsonLd";
import { featuredUniversities, institutions, site } from "@/lib/content";
import { breadcrumbSchema, pageMetadata } from "@/lib/metadata";
import { slugify } from "@/lib/slugs";

export const metadata = pageMetadata("University and College Directory", "Search institutions currently listed on Desire Educational Consultancy’s public website by name and destination. Listings do not imply a recruitment partnership.", "/universities");

export default function UniversitiesPage({ searchParams }: { searchParams: { country?: string; q?: string } }) {
  const itemList = { "@context": "https://schema.org", "@type": "ItemList", name: "Institutions mentioned by Desire Educational Consultancy", numberOfItems: institutions.length, itemListElement: institutions.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, url: item.url })) };
  return <>
    <JsonLd data={itemList} /><JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Universities", item: `${site.domain}/universities` }])} />
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Universities" }]} /><span className="eyebrow"><i />Institution directory</span><h1>Discover academic possibilities.</h1><p>Search institutions featured on the current Desire website by name or destination. Open the official institution site to verify current courses, entry criteria and application details.</p></div><div className="page-hero-aside"><p>These names are a starting point for independent research. Their inclusion does not confirm a recruitment or admission partnership.</p></div></div></section>
    <section className="section shell"><div className="section-heading"><div><span className="eyebrow"><i />Official university sources</span><h2>Six places to begin your research.</h2><p>These selected institutions have direct links to their official admissions and funding information. Requirements, program details and awards vary by applicant and course.</p></div></div><div className="directory-grid">{featuredUniversities.map((university) => <article className="institution-card" key={university.name}><div><div className="institution-card-foot"><span>{university.country} · {university.city}</span></div><h3><Link href={`/universities/${slugify(university.name)}`}>{university.name}</Link></h3></div><div className="institution-card-foot" style={{ alignItems: "flex-start", flexDirection: "column" }}><a href={university.admissions} target="_blank" rel="noreferrer">{university.admissionsLabel} ↗</a><a href={university.funding} target="_blank" rel="noreferrer">{university.fundingLabel} ↗</a></div></article>)}</div><p className="review-note">Official sources checked 12 November 2026. These are research references, not a partner list or an admissions recommendation.</p></section>
    <section className="section section-paper"><div className="shell"><UniversityDirectory initialCountry={searchParams.country} initialQuery={searchParams.q} /><p className="directory-note">Institution names are shown as published on Desire’s website, with standard spelling corrections where clear. Verify current provider status and course availability directly with each institution. The current social and institutional assets were not supplied in the project folder, so the directory uses names rather than unverified logos.</p></div></section>
    <CTASection title="Want help narrowing the options?" copy="Tell us what you hope to study and we’ll help you identify the next useful question." button="Discuss your shortlist" />
  </>;
}
