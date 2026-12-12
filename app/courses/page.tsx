import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import { CourseFinder } from "@/components/CourseFinder";
import CTASection from "@/components/CTASection";
import JsonLd from "@/components/JsonLd";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site } from "@/lib/content";

export const metadata = pageMetadata("Course and University Search", "Search fields of study and compare course options using verified information from official providers.", "/courses");

export default function CoursesPage() {
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Courses", item: `${site.domain}/courses` }])} />
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Courses" }]} /><span className="eyebrow"><i />Start with the subject</span><h1>Find a course worth exploring.</h1><p>Build a shortlist around what you want to study, then confirm programme details with the institution.</p></div><div className="page-hero-aside"><p>A small source-linked starter catalogue is available for New Zealand and U.S. study. It is not comprehensive; confirm each programme's current details with its institution.</p><Link className="text-link" href="/universities">Browse institution research <ArrowRight size={15} /></Link></div></div></section>
    <section className="section shell"><CourseFinder /></section>
    <CTASection title="Want help shaping your shortlist?" copy="A counsellor can help you identify the questions to check on each provider’s official course page." button="Talk with a counsellor" />
  </>;
}
