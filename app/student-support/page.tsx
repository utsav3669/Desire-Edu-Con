import Link from "next/link";
import { ArrowRight, CalendarCheck, CheckCircle2, ClipboardList, MessageCircle } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import CTASection from "@/components/CTASection";
import JsonLd from "@/components/JsonLd";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site } from "@/lib/content";

export const metadata = pageMetadata("Student Support After Arrival", "Learn about a planned student support journey after arrival, from enrolment questions to regular check-ins.", "/student-support");

const milestones = [
  { icon: CheckCircle2, title: "Arrival confirmation", timing: "After arrival", description: "Let the team know you have reached your destination and identify any urgent question you need help directing to the right provider." },
  { icon: ClipboardList, title: "Accommodation and enrolment guidance", timing: "First days", description: "Use your institution’s instructions to confirm accommodation details, registration, orientation and class enrolment." },
  { icon: CalendarCheck, title: "30-day check-in", timing: "First month", description: "Review how settling in and study routines are going, and note any question that should go to the school or a local service." },
  { icon: MessageCircle, title: "90-day and semester follow-ups", timing: "Ongoing", description: "Share feedback and identify practical support questions as your study continues." },
];

export default function StudentSupportPage() {
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Student support", item: `${site.domain}/student-support` }])} />
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Student support" }]} /><span className="eyebrow"><i />A continuing conversation</span><h1>Support as you settle into study.</h1><p>Understand the kinds of check-ins and practical guidance that can support a student’s transition abroad.</p></div><div className="page-hero-aside"><p>This is an informational description of the intended student support journey. It is not a live tracking system and does not promise accommodation, airport pickup or employment.</p></div></div></section>
    <section className="section shell"><div className="support-timeline">{milestones.map(({ icon: Icon, title, timing, description }, index) => <article className="support-milestone" key={title}><span className="support-milestone-number">0{index + 1}</span><span className="support-milestone-icon"><Icon size={20} /></span><div><span className="eyebrow"><i />{timing}</span><h2>{title}</h2><p>{description}</p></div></article>)}</div></section>
    <section className="section section-paper"><div className="shell parent-info-grid"><div><span className="eyebrow"><i />Need help now?</span><h2>Start with the institution or local emergency service.</h2><p>For urgent safety or health needs, use local emergency services and the university’s official support contacts. Desire can help you find the right channel for non-urgent study questions.</p></div><div className="parent-info-list"><Link href="/prepare">Before-departure checklist <ArrowRight size={15} /></Link><Link href="/arrival">Arrival and settlement guides <ArrowRight size={15} /></Link><Link href="/parents">Information for parents <ArrowRight size={15} /></Link></div></div></section>
    <CTASection title="Keep your next question close at hand." copy="Contact the Desire team to ask about student support that is currently available." button="Contact Desire" />
  </>;
}
