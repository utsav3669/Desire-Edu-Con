import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import Breadcrumb from "@/components/Breadcrumb";
import JsonLd from "@/components/JsonLd";
import CTASection from "@/components/CTASection";
import { courseCatalogue, type CourseRecord } from "@/lib/course-catalogue";
import { site } from "@/lib/content";
import { breadcrumbSchema, pageMetadata } from "@/lib/metadata";
import { getPublishedRecord, getPublishedRecords } from "@/lib/cms/public";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export function generateStaticParams() {
  return courseCatalogue.map((course) => ({ slug: course.id }));
}

export const dynamicParams = true;

function secureUrl(value: unknown) {
  if (typeof value !== "string") return "";
  try { const url = new URL(value); return url.protocol === "https:" ? url.toString() : ""; } catch { return ""; }
}

async function getCourse(slug: string): Promise<CourseRecord | undefined> {
  const rows = await getPublishedRecords("courses");
  const record = rows?.find((item) => item.slug === slug);
  if (!record) return courseCatalogue.find((course) => course.id === slug);
  const data = record.data ?? {};
  const text = (key: string) => typeof data[key] === "string" ? String(data[key]) : "";
  return {
    id: record.slug ?? slug,
    title: record.title,
    countrySlug: text("countrySlug") === "new-zealand" ? "new-zealand" : "usa",
    country: text("country") || "Confirm destination",
    level: text("level"), subject: text("subject"), institution: text("institution"), location: text("location"),
    qualification: text("qualification"), duration: text("duration"), intake: text("intake"),
    tuitionMin: Number(data.tuitionMin) || 0, tuitionMax: Number(data.tuitionMax) || 0,
    currency: text("currency") === "NZD" ? "NZD" : "USD",
    tuitionYear: text("tuitionYear") || undefined, tuitionLabel: text("tuitionLabel"), tuitionNote: text("tuitionNote"),
    officialUrl: secureUrl(data.officialUrl), admissionsUrl: secureUrl(data.admissionsUrl),
    englishRequirementsUrl: secureUrl(data.englishRequirementsUrl) || undefined, tuitionUrl: secureUrl(data.tuitionUrl),
    durationUrl: secureUrl(data.durationUrl) || undefined, intakeUrl: secureUrl(data.intakeUrl) || undefined,
    reviewedAt: text("reviewedAt") || "2026-12-08",
  };
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const course = await getCourse(params.slug);
  if (!course) return { title: "Programme not found" };
  return pageMetadata(`${course.title} at ${course.institution}`, `Programme outline, source-linked tuition estimate, duration and intake information for ${course.title} at ${course.institution}. Verify current details with the institution.`, `/courses/${course.id}`);
}

export default async function CourseProfilePage({ params }: { params: { slug: string } }) {
  const [course, pageRecord] = await Promise.all([getCourse(params.slug), getPublishedRecord("pages", "course-detail")]);
  if (!course) notFound();
  const sections = mergeRoutePageSections("course-detail", pageRecord?.data?.sections);
  const url = `${site.domain}/courses/${course.id}`;
  const courseSchema = { "@context": "https://schema.org", "@type": "Course", name: course.title, description: `${course.qualification} programme at ${course.institution}; details are subject to confirmation by the institution.`, provider: { "@type": "CollegeOrUniversity", name: course.institution }, url: course.officialUrl };
  const links = [
    { label: "Official programme page", href: course.officialUrl },
    { label: "Entry requirements", href: course.admissionsUrl },
    ...(course.englishRequirementsUrl ? [{ label: "English proficiency requirements", href: course.englishRequirementsUrl }] : []),
    { label: "Tuition source", href: course.tuitionUrl },
    ...(course.durationUrl ? [{ label: "Duration source", href: course.durationUrl }] : []),
    ...(course.intakeUrl ? [{ label: "Intake and application dates", href: course.intakeUrl }] : []),
  ].filter((link) => link.href);
  return <>
    <JsonLd data={courseSchema} /><JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Courses", item: `${site.domain}/courses` }, { name: course.title, item: url }])} />
    {sections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Courses", href: "/courses" }, { label: course.title }]} /><span className="eyebrow"><i />{String(sections.hero.eyebrow)}</span><h1>{course.title}</h1><p>{course.institution} · {course.location} · {course.qualification}</p></div><div className="page-hero-aside"><p>{String(sections.hero.aside)}</p><span>{String(sections.hero.sourceDateLabel)} {course.reviewedAt}</span></div></div></section>}
    <section className="section shell"><div className="course-profile-layout">
      {sections.snapshot.visible !== false && <article className="course-profile-card"><span className="eyebrow"><i />{String(sections.snapshot.eyebrow)}</span><h2>{String(sections.snapshot.heading)}</h2><dl className="course-profile-facts">{(["country", "level", "subject", "qualification", "duration", "intake"] as const).map((key) => <div key={key}><dt>{String((sections.snapshot.fields as Record<string, unknown>)[key])}</dt><dd>{course[key]}</dd></div>)}</dl></article>}
      {sections.cost.visible !== false && <article className="course-profile-card course-cost-card"><span className="eyebrow"><i />{String(sections.cost.eyebrow)}</span><h2>{course.tuitionLabel}</h2><p>{course.tuitionNote}</p><p>{String(sections.cost.comparisonNote)}</p><Link className="button button-primary" href={String(sections.cost.href)}>{String(sections.cost.button)} <ArrowRight size={15} /></Link></article>}
    </div>
      {sections.sources.visible !== false && <article className="course-profile-sources"><span className="eyebrow"><i />{String(sections.sources.eyebrow)}</span><h2>{String(sections.sources.heading)}</h2><div className="course-source-grid">{links.map((link) => { const key = link.label === "Official programme page" ? "programme" : link.label === "Entry requirements" ? "entry" : link.label === "English proficiency requirements" ? "english" : link.label === "Tuition source" ? "tuition" : link.label === "Duration source" ? "duration" : "intake"; return <a key={link.href} href={link.href} target="_blank" rel="noreferrer">{String((sections.sources.links as Record<string, unknown>)[key])}<ArrowUpRight size={15} /></a>; })}</div></article>}
      {sections.reviewNote.visible !== false && <p className="review-note">{String(sections.reviewNote.text)}</p>}
      {sections.nextLinks.visible !== false && <div className="profile-next-links"><Link className="text-link" href="/courses">{String(sections.nextLinks.finder)} <ArrowRight size={15} /></Link><Link className="text-link" href="/appointments">{String(sections.nextLinks.consultation)} <ArrowRight size={15} /></Link></div>}
    </section>
    {sections.callToAction.visible !== false && <CTASection title={String(sections.callToAction.title)} copy={String(sections.callToAction.copy)} button={String(sections.callToAction.button)} href={String(sections.callToAction.href)} />}
  </>;
}
