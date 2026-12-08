import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ArrowRight, Globe2 } from "lucide-react";
import { notFound } from "next/navigation";
import Breadcrumb from "@/components/Breadcrumb";
import JsonLd from "@/components/JsonLd";
import { countries, featuredUniversities, institutions, site } from "@/lib/content";
import { breadcrumbSchema, pageMetadata } from "@/lib/metadata";
import { slugify } from "@/lib/slugs";

const profileSlugs = Array.from(new Set([
  ...institutions.map((item) => slugify(item.name)),
  ...featuredUniversities.map((item) => slugify(item.name)),
]));

export function generateStaticParams() {
  return profileSlugs.map((slug) => ({ slug }));
}

function getProfile(slug: string) {
  const institution = institutions.find((item) => slugify(item.name) === slug);
  const featured = featuredUniversities.find((item) => slugify(item.name) === slug);
  if (!institution && !featured) return null;
  const name = institution?.name || featured!.name;
  const country = countries.find((item) => item.slug === institution?.slug)?.name || featured?.country || "Confirm with the institution";
  return { institution, featured, name, country };
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const profile = getProfile(params.slug);
  if (!profile) return { title: "Institution not found" };
  return pageMetadata(`${profile.name} | Institution Research`, `Official source links and research notes for ${profile.name}. Confirm course, intake, fees, entry rules and provider status directly with the institution.`, `/universities/${params.slug}`);
}

export default function UniversityProfilePage({ params }: { params: { slug: string } }) {
  const profile = getProfile(params.slug);
  if (!profile) notFound();
  const { institution, featured, name, country } = profile;
  const website = institution?.url;
  const statusUrl = institution?.statusUrl;
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Universities", item: `${site.domain}/universities` }, { name, item: `${site.domain}/universities/${params.slug}` }])} />
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Universities", href: "/universities" }, { label: name }]} /><span className="eyebrow"><i />Institution research profile</span><h1>{name}</h1><p>{country} · Use this page to start independent research. Confirm current programmes, campus, intake, costs and entry requirements with the institution.</p></div><div className="page-hero-aside"><p>Listing on Desire’s website does not establish a recruitment partnership, recommendation or current programme availability.</p></div></div></section>
    <section className="section shell"><div className="profile-source-grid">
      <article className="content-card"><span className="eyebrow"><i />Official sources</span><h2>Check details at the source.</h2>{statusUrl ? <p className="institution-status">{institution?.status || "Status notice available"}</p> : null}
        <div className="profile-source-links">
          {statusUrl ? <a href={statusUrl} target="_blank" rel="noreferrer"><Globe2 size={17} />Official status notice <ArrowUpRight size={15} /></a> : website ? <a href={website} target="_blank" rel="noreferrer"><Globe2 size={17} />Official institution website <ArrowUpRight size={15} /></a> : null}
          {featured && <a href={featured.admissions} target="_blank" rel="noreferrer">{featured.admissionsLabel} <ArrowUpRight size={15} /></a>}
          {featured && <a href={featured.funding} target="_blank" rel="noreferrer">{featured.fundingLabel} <ArrowUpRight size={15} /></a>}
        </div>
      </article>
      <article className="content-card"><span className="eyebrow"><i />Research checklist</span><h2>Confirm these details for your course.</h2><ul className="profile-checklist"><li>Exact programme title, qualification and study mode</li><li>Campus, next available intake and application deadline</li><li>Academic prerequisites and accepted English evidence</li><li>Tuition, deposits, living costs and payment dates</li><li>Current scholarships and award conditions</li><li>Institution status and eligibility for your study plans</li></ul></article>
    </div><p className="review-note">Desire has not published programme-specific fees or admission requirements for this profile. Details can change by course and intake; use the institution’s current official pages.</p><div className="profile-next-links"><Link className="text-link" href="/courses">Build a course shortlist <ArrowRight size={15} /></Link><Link className="text-link" href="/plan-your-finances">Plan study costs <ArrowRight size={15} /></Link><Link className="text-link" href="/universities">Back to institution directory <ArrowRight size={15} /></Link></div></section>
  </>;
}
