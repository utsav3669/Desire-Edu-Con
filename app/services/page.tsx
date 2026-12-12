import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import Picture from "@/components/Picture";
import SectionHeading from "@/components/SectionHeading";
import CTASection from "@/components/CTASection";
import { services } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Study Abroad Services", "Explore admission counselling, test preparation, scholarship guidance, application assistance, education loan planning and Australian OSHC support.", "/services");

export default function ServicesPage() {
  return <>
    <section className="page-hero services-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Services" }]} /><span className="eyebrow"><i />How we can help</span><h1>Support for a more considered study plan.</h1><p>Choose the service that fits the question you are working through. Each step should add clarity, not pressure.</p></div><div className="page-hero-aside"><p>Every service begins with an understanding of your academic profile, interests and next goal.</p></div></div></section>
    <section className="section shell services-intro"><div className="intro-grid"><div className="intro-copy"><span className="eyebrow"><i />A useful starting point</span><h2>Study abroad is a series of decisions.</h2><p>Course research, application planning, funding and test preparation each ask different questions. Desire Educational Consultancy’s services are designed to help students move through those questions in a practical order.</p><p>Availability, providers and schedules can change. Contact the team to confirm the current scope of each service before making a commitment.</p><Link className="button button-primary" href="/contact">Ask about a service <ArrowUpRight size={16} /></Link></div><figure className="intro-image"><Picture photo="/images/services/laptop-with-notepad.webp" alt="Laptop and open notebook on a desk" width={900} /><span className="image-caption">Begin with what you want to understand.</span></figure></div></section>
    <section className="section section-paper services-list-section"><div className="shell"><SectionHeading eyebrow="Six ways to begin" title="Guidance for each part of the plan." copy="Open a service to see what it covers, what to prepare and what questions to ask." /><div className="service-list">{services.map((service, i) => <Link className="service-row" href={`/services/${service.slug}`} key={service.slug}><span className="service-number">0{i + 1}</span><span><h3>{service.name}</h3><p>{service.intro}</p></span><ArrowUpRight size={19} /></Link>)}</div></div></section>
    <section className="section shell services-process-section"><SectionHeading eyebrow="A sensible sequence" title="A process you can follow." copy="The exact steps vary by student and destination. A clear sequence gives each decision the attention it needs." /><div className="process-grid">{["Listen and assess", "Research your options", "Set a plan and timeline", "Prepare your documents", "Review the next requirements", "Make an informed decision", "Prepare for departure"].map((v, i) => <div className="process-step" key={v}><b>0{i + 1}</b><span>{v}</span></div>)}</div></section>
    <CTASection />
  </>;
}
