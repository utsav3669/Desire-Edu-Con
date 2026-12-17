import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import Picture from "@/components/Picture";
import FAQList from "@/components/FAQList";
import EnquiryForm from "@/components/EnquiryForm";
import JsonLd from "@/components/JsonLd";
import { services, site } from "@/lib/content";
import { breadcrumbSchema, pageMetadata } from "@/lib/metadata";
import { getPublishedRecord } from "@/lib/cms/public";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export const dynamicParams = true;
export function generateStaticParams() { return services.map((service) => ({ slug: service.slug })); }
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const record = await getPublishedRecord("services", params.slug);
  const service = record ? { ...(record.data as typeof services[number]), slug: record.slug ?? params.slug, name: record.title, intro: String(record.data?.intro ?? "") } : services.find((item) => item.slug === params.slug);
  if (!service) return {};
  return pageMetadata(service.name, service.intro, `/services/${service.slug}`, service.image);
}

export default async function ServiceDetailPage({ params }: { params: { slug: string } }) {
  const [record, pageRecord] = await Promise.all([getPublishedRecord("services", params.slug), getPublishedRecord("pages", "service-detail")]);
  const service = record ? {
    ...(record.data as typeof services[number]), slug: record.slug ?? params.slug, name: record.title,
    eyebrow: String(record.data?.eyebrow ?? "Student support"), intro: String(record.data?.intro ?? ""),
    image: String(record.data?.image ?? "/images/services/admission-counselling.webp"), imageAlt: String(record.data?.imageAlt ?? ""),
    details: Array.isArray(record.data?.details) ? record.data.details.filter((item: unknown): item is string => typeof item === "string") : [],
    faqs: Array.isArray(record.data?.faqs) ? record.data.faqs.filter((item: unknown): item is [string, string] => Array.isArray(item) && item.length >= 2 && item.every((part: unknown) => typeof part === "string")) : [],
  } : services.find((item) => item.slug === params.slug);
  if (!service) notFound();
  const sections = mergeRoutePageSections("service-detail", pageRecord?.data?.sections);
  const breadcrumb = [{ label: "Services", href: "/services" }, { label: service.name }];
  const schema = { "@context": "https://schema.org", "@type": "Service", name: service.name, serviceType: service.name, description: service.intro, provider: { "@type": "EducationalOrganization", name: site.name, url: site.domain }, areaServed: "Nepal", url: `${site.domain}/services/${service.slug}` };
  return <>
    <JsonLd data={schema} /><JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Services", item: `${site.domain}/services` }, { name: service.name, item: `${site.domain}/services/${service.slug}` }])} />
    {sections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={breadcrumb} /><span className="eyebrow"><i />{service.eyebrow}</span><h1>{service.name}</h1><p>{service.intro}</p></div><div className="page-hero-aside"><p>{String(sections.hero.aside)}</p></div></div></section>}
    {sections.image.visible !== false && <div className="image-wide"><Picture photo={service.image} alt={service.imageAlt} width={1600} /><span className="image-wide-caption">{String(sections.image.caption)}</span></div>}
    {sections.details.visible !== false && <section className="section shell"><div className="detail-grid"><article className="detail-main"><h2>{String(sections.details.heading)}</h2><p>{String(sections.details.introduction)}</p><ul>{service.details.map((item) => <li key={item}>{item}</li>)}</ul><h2>{String(sections.details.processHeading)}</h2><p>{String(sections.details.processCopy)}</p><h2>{String(sections.details.prepareHeading)}</h2><ul>{(Array.isArray(sections.details.preparation) ? sections.details.preparation : []).map((item) => <li key={String(item)}>{String(item)}</li>)}</ul><h2>{String(sections.details.importantHeading)}</h2><p>{String(sections.details.importantCopy)}</p><div style={{ marginTop: 28 }}><Link href={String(sections.details.destinationHref)} className="text-link">{String(sections.details.destinationLink)} <ArrowUpRight size={16} /></Link></div></article>{sections.sidebar.visible !== false && <aside className="detail-aside"><span className="eyebrow"><i />{String(sections.sidebar.eyebrow)}</span><h3>{String(sections.sidebar.heading)}</h3><p>{String(sections.sidebar.copy)}</p><Link className="button button-primary" href={String(sections.sidebar.href)}>{String(sections.sidebar.button)} <ArrowUpRight size={16} /></Link><Link href={String(sections.sidebar.secondaryHref)}>{String(sections.sidebar.secondaryLink)}</Link></aside>}</div></section>}
    {sections.faqs.visible !== false && <FAQList items={service.faqs as [string, string][]} title={`${service.name}: ${String(sections.faqs.titleSuffix)}`} />}
    {sections.enquiry.visible !== false && <section className="form-section"><div className="shell form-layout"><div className="form-intro"><span className="eyebrow"><i />{String(sections.enquiry.eyebrow)}</span><h2>{String(sections.enquiry.heading)}</h2><p>{String(sections.enquiry.copy)}</p></div><EnquiryForm /></div></section>}
  </>;
}
