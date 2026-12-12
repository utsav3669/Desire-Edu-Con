import Breadcrumb from "@/components/Breadcrumb";
import { AppointmentPlanner } from "@/components/InteractiveTools";
import JsonLd from "@/components/JsonLd";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site } from "@/lib/content";

export const metadata = pageMetadata("Counselling Appointment Request", "Choose a preferred time for student or family counselling. Appointment requests require confirmation by Desire.", "/appointments");

export default function AppointmentPage() {
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Appointments", item: `${site.domain}/appointments` }])} />
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Appointments" }]} /><span className="eyebrow"><i />Student or family conversation</span><h1>Request a counselling time.</h1><p>Choose a preferred time window and contact details. A team member must confirm availability before anything is booked.</p></div><div className="page-hero-aside"><p>Call 01-4528538 or message Desire on WhatsApp if you need to confirm a time directly.</p></div></div></section>
    <section className="section shell"><AppointmentPlanner /></section>
  </>;
}
