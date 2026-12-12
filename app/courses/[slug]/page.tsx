import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import Breadcrumb from "@/components/Breadcrumb";
import JsonLd from "@/components/JsonLd";
import CTASection from "@/components/CTASection";
import { courseCatalogue } from "@/lib/course-catalogue";
import { site } from "@/lib/content";
import { breadcrumbSchema, pageMetadata } from "@/lib/metadata";

export function generateStaticParams() {
  return courseCatalogue.map((course) => ({ slug: course.id }));
}

function getCourse(slug: string) { return courseCatalogue.find((course) => course.id === slug); }

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const course = getCourse(params.slug);
  if (!course) return { title: "Programme not found" };
  return pageMetadata(`${course.title} at ${course.institution}`, `Programme outline, source-linked tuition estimate, duration and intake information for ${course.title} at ${course.institution}. Verify current details with the institution.`, `/courses/${course.id}`);
}

export default function CourseProfilePage({ params }: { params: { slug: string } }) {
  const course = getCourse(params.slug);
  if (!course) notFound();
  const url = `${site.domain}/courses/${course.id}`;
  const courseSchema = { "@context": "https://schema.org", "@type": "Course", name: course.title, description: `${course.qualification} programme at ${course.institution}; details are subject to confirmation by the institution.`, provider: { "@type": "CollegeOrUniversity", name: course.institution }, url: course.officialUrl };
  const links = [
    { label: "Official programme page", href: course.officialUrl },
    { label: "Entry requirements", href: course.admissionsUrl },
    ...(course.englishRequirementsUrl ? [{ label: "English proficiency requirements", href: course.englishRequirementsUrl }] : []),
    { label: "Tuition source", href: course.tuitionUrl },
    ...(course.durationUrl ? [{ label: "Duration source", href: course.durationUrl }] : []),
    ...(course.intakeUrl ? [{ label: "Intake and application dates", href: course.intakeUrl }] : []),
  ];
  return <>
    <JsonLd data={courseSchema} /><JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Courses", item: `${site.domain}/courses` }, { name: course.title, item: url }])} />
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Courses", href: "/courses" }, { label: course.title }]} /><span className="eyebrow"><i />Source-linked programme profile</span><h1>{course.title}</h1><p>{course.institution} · {course.location} · {course.qualification}</p></div><div className="page-hero-aside"><p>This profile is a research starting point. The institution sets admission decisions, live intakes, fees, programme delivery and exact requirements.</p><span>Sources last checked 8 December 2026</span></div></div></section>
    <section className="section shell"><div className="course-profile-layout">
      <article className="course-profile-card"><span className="eyebrow"><i />Programme snapshot</span><h2>What to check for this option.</h2><dl className="course-profile-facts"><div><dt>Destination</dt><dd>{course.country}</dd></div><div><dt>Study level</dt><dd>{course.level}</dd></div><div><dt>Subject</dt><dd>{course.subject}</dd></div><div><dt>Qualification</dt><dd>{course.qualification}</dd></div><div><dt>Duration</dt><dd>{course.duration}</dd></div><div><dt>Current intake reference</dt><dd>{course.intake}</dd></div></dl></article>
      <article className="course-profile-card course-cost-card"><span className="eyebrow"><i />Published cost reference</span><h2>{course.tuitionLabel}</h2><p>{course.tuitionNote}</p><p>Use this as a reference for comparison, not a personal quote. Confirm the exact amount for your course choices, study load and intended year.</p><Link className="button button-primary" href="/plan-your-finances/study-cost-calculator">Add costs to your budget <ArrowRight size={15} /></Link></article>
    </div>
      <article className="course-profile-sources"><span className="eyebrow"><i />Confirm requirements directly</span><h2>Official programme and application sources.</h2><div className="course-source-grid">{links.map((link) => <a key={link.label} href={link.href} target="_blank" rel="noreferrer">{link.label}<ArrowUpRight size={15} /></a>)}</div></article>
      <p className="review-note">Entry requirements, tuition and intakes may change or vary by applicant. This profile does not guarantee admission, a scholarship or a visa outcome.</p>
      <div className="profile-next-links"><Link className="text-link" href="/courses">Back to the course finder <ArrowRight size={15} /></Link><Link className="text-link" href="/appointments">Discuss your shortlist <ArrowRight size={15} /></Link></div>
    </section>
    <CTASection title="Compare another option." copy="Use the destination and annual tuition filters to keep your shortlist organised." button="Return to course finder" href="/courses" />
  </>;
}
