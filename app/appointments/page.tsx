import Breadcrumb from "@/components/Breadcrumb";
import StoredAppointmentPlanner from "@/components/StoredAppointmentPlanner";
import CmsPageSectionFlow from "@/components/CmsPageSectionFlow";
import JsonLd from "@/components/JsonLd";
import { pageMetadata, breadcrumbSchema } from "@/lib/metadata";
import { site } from "@/lib/content";
import { getPublishedRecord } from "@/lib/cms/public";
import { appointmentRequestPage } from "@/lib/cms/default-page-content";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export const metadata = pageMetadata("Counselling Appointment Request", "Choose a preferred time for student or family counselling. Appointment requests require confirmation by Desire.", "/appointments");

export default async function AppointmentPage() {
  const record = await getPublishedRecord("pages", appointmentRequestPage.slug);
  const content = { ...appointmentRequestPage, ...(record?.data as Partial<typeof appointmentRequestPage> | undefined) };
  const sections = mergeRoutePageSections("appointments", record?.data?.sections);
  return <>
    <JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Appointments", item: `${site.domain}/appointments` }])} />
    <CmsPageSectionFlow sectionKeys={Object.keys(sections).filter((key) => sections[key]?.visible !== false)} order={record?.data.sectionOrder}>
    {sections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Appointments" }]} /><span className="eyebrow"><i />{content.heroEyebrow}</span><h1>{content.heroTitle}</h1><p>{content.heroIntro}</p></div><div className="page-hero-aside"><p>{content.heroAside}</p></div></div></section>}
    {sections.appointmentPlanner.visible !== false && <section className="section shell"><StoredAppointmentPlanner /></section>}
    </CmsPageSectionFlow>
  </>;
}
