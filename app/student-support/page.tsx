import Link from "next/link";
import { ArrowRight, CalendarCheck, CheckCircle2, ClipboardList, MessageCircle } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import CTASection from "@/components/CTASection";
import CmsPageSectionFlow from "@/components/CmsPageSectionFlow";
import JsonLd from "@/components/JsonLd";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site } from "@/lib/content";
import { getPublishedRecord } from "@/lib/cms/public";
import { studentSupportPage } from "@/lib/cms/default-page-content";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export const metadata = pageMetadata("Student Support After Arrival", "Learn about a planned student support journey after arrival, from enrolment questions to regular check-ins.", "/student-support");

const milestones = [
  { icon: CheckCircle2, title: "Arrival confirmation", timing: "After arrival", description: "Let the team know you have reached your destination and identify any urgent question you need help directing to the right provider." },
  { icon: ClipboardList, title: "Accommodation and enrolment guidance", timing: "First days", description: "Use your institution’s instructions to confirm accommodation details, registration, orientation and class enrolment." },
  { icon: CalendarCheck, title: "30-day check-in", timing: "First month", description: "Review how settling in and study routines are going, and note any question that should go to the school or a local service." },
  { icon: MessageCircle, title: "90-day and semester follow-ups", timing: "Ongoing", description: "Share feedback and identify practical support questions as your study continues." },
];

export default async function StudentSupportPage() {
  const [record, pageRecord] = await Promise.all([getPublishedRecord("studentSupport", studentSupportPage.slug), getPublishedRecord("pages", "student-support")]);
  const sections = mergeRoutePageSections("student-support", pageRecord?.data?.sections);
  const content = { ...studentSupportPage, ...(record?.data as Partial<typeof studentSupportPage> | undefined) };
  const icons = [CheckCircle2, ClipboardList, CalendarCheck, MessageCircle];
  const resolvedMilestones = content.milestones.map((item, index) => ({ ...item, icon: icons[index % icons.length] }));
  const supportLinks = Array.isArray(sections.urgentHelp.links) ? sections.urgentHelp.links.flatMap((item) => item && typeof item === "object" && typeof item.label === "string" && typeof item.href === "string" && item.href.startsWith("/") ? [item as { label: string; href: string }] : []) : [];
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Student support", item: `${site.domain}/student-support` }])} />
    <CmsPageSectionFlow sectionKeys={Object.keys(sections).filter((key) => sections[key]?.visible !== false)} order={pageRecord?.data.sectionOrder}>
    {sections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Student support" }]} /><span className="eyebrow"><i />{content.heroEyebrow}</span><h1>{content.heroTitle}</h1><p>{content.heroIntro}</p></div><div className="page-hero-aside"><p>{content.heroAside}</p></div></div></section>}
    {sections.milestones.visible !== false && <section className="section shell"><div className="support-timeline">{resolvedMilestones.map(({ icon: Icon, title, timing, description }, index) => <article className="support-milestone" key={title}><span className="support-milestone-number">0{index + 1}</span><span className="support-milestone-icon"><Icon size={20} /></span><div><span className="eyebrow"><i />{timing}</span><h2>{title}</h2><p>{description}</p></div></article>)}</div></section>}
    {sections.urgentHelp.visible !== false && <section className="section section-paper"><div className="shell parent-info-grid"><div><span className="eyebrow"><i />{String(sections.urgentHelp.eyebrow)}</span><h2>{content.supportHeading}</h2><p>{content.supportCopy}</p></div><div className="parent-info-list">{supportLinks.map((item) => <Link href={item.href} key={item.href}>{item.label} <ArrowRight size={15} /></Link>)}</div></div></section>}
    {sections.callToAction.visible !== false && <CTASection title={content.callToActionTitle} copy={content.callToActionCopy} button={String(sections.callToAction.button)} href={String(sections.callToAction.href)} />}
    </CmsPageSectionFlow>
  </>;
}
