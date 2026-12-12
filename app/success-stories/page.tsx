import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import Testimonials from "@/components/Testimonials";
import CTASection from "@/components/CTASection";
import JsonLd from "@/components/JsonLd";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site, testimonials } from "@/lib/content";

export const metadata = pageMetadata("Student Success Stories", "Read student testimonials published by Desire Educational Consultancy. Individual outcomes vary and are not guarantees.", "/success-stories");

export default function SuccessStoriesPage() {
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Student stories", item: `${site.domain}/success-stories` }])} />
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Student stories" }]} /><span className="eyebrow"><i />Published student voices</span><h1>Every journey is personal.</h1><p>Read testimonials and study details published on Desire’s existing website.</p></div><div className="page-hero-aside"><p>Student testimonials are presented as published. No stock portraits are paired with the stories, and individual outcomes vary.</p></div></div></section>
    <section className="section story-section"><div className="shell story-layout"><div className="story-heading"><span className="eyebrow"><i />Student stories</span><h2>Real journeys. Real achievements.</h2><p>The words and details below come from existing public Desire content.</p><Link href="/about#student-stories" className="text-link">About Desire <ArrowRight size={16} /></Link></div><Testimonials /></div><div className="shell student-story-list"><p className="review-note">{testimonials.length} published testimonials are available. Stories are not guarantees of admission, scholarship, visa or employment outcomes.</p></div></section>
    <CTASection title="Start with your own goals." copy="A counsellor can help you build a plan around your academic background and questions." button="Talk with Desire" />
  </>;
}
