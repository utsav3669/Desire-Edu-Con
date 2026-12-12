import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import OfficeLocations from "@/components/OfficeLocations";
import CTASection from "@/components/CTASection";
import JsonLd from "@/components/JsonLd";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site } from "@/lib/content";

export const metadata = pageMetadata("Team and Office", "Meet Desire Educational Consultancy’s published leadership and find the confirmed Kathmandu head office contact details.", "/about/team-office");

export default function TeamOfficePage() {
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "About us", item: `${site.domain}/about` }, { name: "Team and office", item: `${site.domain}/about/team-office` }])} />
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "About us", href: "/about" }, { label: "Team and office" }]} /><span className="eyebrow"><i />Desire in Kathmandu</span><h1>Meet the team and find the office.</h1><p>Review the published company information and confirmed head office contact details.</p></div><div className="page-hero-aside"><p>Additional team biographies and branch information will be added when Desire confirms the details and provides approved photography.</p><Link className="text-link" href="/about#our-team">Read the published message <ArrowRight size={15} /></Link></div></div></section>
    <OfficeLocations />
    <CTASection title="Visit or contact the Kathmandu office." copy="Dillibazar, Kathmandu, Nepal · 01-4528538 · WhatsApp +977 9802356119" button="Contact Desire" />
  </>;
}
