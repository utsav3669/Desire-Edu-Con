import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import { CourseFinder } from "@/components/CourseFinder";
import CTASection from "@/components/CTASection";
import CmsPageSectionFlow from "@/components/CmsPageSectionFlow";
import JsonLd from "@/components/JsonLd";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { countries, site } from "@/lib/content";
import { courseCatalogue, type CourseRecord } from "@/lib/course-catalogue";
import { getPublishedRecord, getPublishedRecords } from "@/lib/cms/public";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export const metadata = pageMetadata("Course and University Search", "Search fields of study and compare course options using verified information from official providers.", "/courses");

export default async function CoursesPage() {
  const [cmsCourses, cmsDestinations, pageRecord] = await Promise.all([getPublishedRecords("courses"), getPublishedRecords("destinations"), getPublishedRecord("pages", "courses")]);
  const sections = mergeRoutePageSections("courses", pageRecord?.data?.sections);
  const destinations = cmsDestinations === null ? countries.map(({ slug, name }) => ({ slug, name })) : cmsDestinations.map((record) => ({ slug: record.slug ?? "", name: record.title })).filter((item) => item.slug);
  const records: CourseRecord[] = cmsCourses === null ? courseCatalogue : cmsCourses.map((record) => {
    const data = record.data ?? {};
    const text = (key: string) => typeof data[key] === "string" ? String(data[key]) : "";
    const url = (key: string) => {
      const value = text(key);
      try { return new URL(value).protocol === "https:" ? value : ""; } catch { return ""; }
    };
    return {
      id: record.slug ?? (text("id") || record.id),
      title: record.title,
      countrySlug: text("countrySlug") || "usa",
      country: text("country") || "Confirm destination",
      level: text("level"), subject: text("subject"), institution: text("institution"), location: text("location"),
      qualification: text("qualification"), duration: text("duration"), intake: text("intake"),
      tuitionMin: Number(data.tuitionMin) || 0, tuitionMax: Number(data.tuitionMax) || 0,
      currency: text("currency") === "NZD" ? "NZD" : "USD",
      tuitionYear: text("tuitionYear") || undefined, tuitionLabel: text("tuitionLabel"), tuitionNote: text("tuitionNote"),
      officialUrl: url("officialUrl"), admissionsUrl: url("admissionsUrl"),
      englishRequirementsUrl: url("englishRequirementsUrl") || undefined, tuitionUrl: url("tuitionUrl"),
      durationUrl: url("durationUrl") || undefined, intakeUrl: url("intakeUrl") || undefined,
      reviewedAt: text("reviewedAt") || "2026-12-08",
    } as CourseRecord;
  });
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Courses", item: `${site.domain}/courses` }])} />
    <CmsPageSectionFlow sectionKeys={Object.keys(sections).filter((key) => sections[key]?.visible !== false)} order={pageRecord?.data.sectionOrder}>
    {sections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Courses" }]} /><span className="eyebrow"><i />{String(sections.hero.eyebrow)}</span><h1>{String(sections.hero.heading)}</h1><p>{String(sections.hero.description)}</p></div><div className="page-hero-aside"><p>{String(sections.hero.aside)}</p><Link className="text-link" href={typeof sections.hero.asideLinkUrl === "string" && sections.hero.asideLinkUrl.startsWith("/") ? sections.hero.asideLinkUrl : "/universities"}>{String(sections.hero.asideLinkLabel)} <ArrowRight size={15} /></Link></div></div></section>}
    {sections.finder.visible !== false && <section className="section shell"><CourseFinder records={records} destinations={destinations} copy={sections.finder} /></section>}
    {sections.callToAction.visible !== false && <CTASection title={String(sections.callToAction.title)} copy={String(sections.callToAction.copy)} button={String(sections.callToAction.button)} href={String(sections.callToAction.href)} />}
    </CmsPageSectionFlow>
  </>;
}
