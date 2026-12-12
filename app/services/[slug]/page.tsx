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

export const dynamicParams = false;
export function generateStaticParams() { return services.map((service) => ({ slug: service.slug })); }
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const service = services.find((item) => item.slug === params.slug);
  if (!service) return {};
  return pageMetadata(service.name, service.intro, `/services/${service.slug}`, service.image);
}

export default function ServiceDetailPage({ params }: { params: { slug: string } }) {
  const service = services.find((item) => item.slug === params.slug);
  if (!service) notFound();
  const breadcrumb = [{ label: "Services", href: "/services" }, { label: service.name }];
  const schema = { "@context": "https://schema.org", "@type": "Service", name: service.name, serviceType: service.name, description: service.intro, provider: { "@type": "EducationalOrganization", name: site.name, url: site.domain }, areaServed: "Nepal", url: `${site.domain}/services/${service.slug}` };
  return <>
    <JsonLd data={schema} /><JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Services", item: `${site.domain}/services` }, { name: service.name, item: `${site.domain}/services/${service.slug}` }])} />
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={breadcrumb} /><span className="eyebrow"><i />{service.eyebrow}</span><h1>{service.name}</h1><p>{service.intro}</p></div><div className="page-hero-aside"><p>Practical guidance from Desire Educational Consultancy in Dillibazar, Kathmandu.</p></div></div></section>
    <div className="image-wide"><Picture photo={service.image} alt={service.imageAlt} width={1600} /><span className="image-wide-caption">A plan shaped around your next step.</span></div>
    <section className="section shell"><div className="detail-grid"><article className="detail-main"><h2>What this service can cover</h2><p>Every student’s situation is different. A first conversation helps identify what is relevant and what information needs to be checked directly with a university, exam provider or government source.</p><ul>{service.details.map((item) => <li key={item}>{item}</li>)}</ul><h2>How it works</h2><p>We start with your academic history, current goals and the questions you need answered. Together, we clarify the task, organise the information and agree on the next steps. If the service depends on current class schedules, lender availability or provider terms, the team will confirm those details with you.</p><h2>What to prepare</h2><ul><li>Your current academic records and a short outline of your plans.</li><li>Any course shortlist, deadlines, test results or funding questions you already have.</li><li>Questions you want the counsellor to answer in the first discussion.</li></ul><h2>Important to know</h2><p>Desire Educational Consultancy can provide counselling and application support, but it does not make admission, scholarship, loan or immigration decisions. Outcomes depend on the institution, lender, scholarship provider or government authority.</p><div style={{ marginTop: 28 }}><Link href="/study-abroad" className="text-link">Explore study destinations <ArrowUpRight size={16} /></Link></div></article><aside className="detail-aside"><span className="eyebrow"><i />Start here</span><h3>Talk through your options.</h3><p>Bring a question or a shortlist. The team can help you understand what comes next.</p><Link className="button button-primary" href="/contact">Request a consultation <ArrowUpRight size={16} /></Link><Link href="/interview-preparation">Interview preparation</Link></aside></div></section>
    <FAQList items={service.faqs as [string, string][]} title={`${service.name}: common questions`} />
    <section className="form-section"><div className="shell form-layout"><div className="form-intro"><span className="eyebrow"><i />Enquire about this service</span><h2>What would you like help with?</h2><p>Share a few details and your email app will open with your enquiry ready to send.</p></div><EnquiryForm /></div></section>
  </>;
}
