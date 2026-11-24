import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import Picture from "@/components/Picture";
import SectionHeading from "@/components/SectionHeading";
import FAQList from "@/components/FAQList";
import CTASection from "@/components/CTASection";
import JsonLd from "@/components/JsonLd";
import { countries, destinationFAQs, site } from "@/lib/content";
import { breadcrumbSchema, pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Study Abroad Destinations from Nepal", "Compare study options in the USA, UK, Australia, Ireland, Canada and New Zealand. Review courses, universities, application steps and official visa guidance.", "/study-abroad");

export default function StudyAbroadPage() {
  const listSchema = { "@context": "https://schema.org", "@type": "ItemList", name: "Study destinations supported by Desire Educational Consultancy", itemListElement: countries.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, url: `${site.domain}/study-abroad/${c.slug}` })) };
  return <>
    <JsonLd data={listSchema} /><JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Study abroad", item: `${site.domain}/study-abroad` }])} />
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Study abroad" }]} /><span className="eyebrow"><i />Six destinations, many possible paths</span><h1>Where could your studies take you?</h1><p>Compare study environments, course options and the first steps for six destinations Desire Educational Consultancy currently supports.</p></div><div className="page-hero-aside"><p>Start with the subject and qualification you want. Then compare providers, costs, application dates and the official student visa process.</p></div></div></section>
    <section className="section shell"><div className="country-grid">{countries.map((country, i) => <Link className="country-card" href={`/study-abroad/${country.slug}`} key={country.slug}><Picture photo={country.image} alt={country.imageAlt} width={850} /><span className="country-content"><span><h3>{country.name}</h3><span>{country.accent}</span></span><span className="country-arrow"><ArrowUpRight size={18} /></span></span></Link>)}</div></section>
    <section className="section section-paper"><div className="shell"><SectionHeading eyebrow="A way to compare" title="Look beyond the country name." copy="The details of the course, provider and city shape the real student experience. Use the same questions to compare each option." /><div className="country-section-grid">{[{ title: "Course fit", text: "Compare course content, academic level, entry requirements and the qualification you will receive." }, { title: "Learning environment", text: "Look at class format, campus facilities, academic support and how students engage with the subject." }, { title: "Location and costs", text: "Research tuition and living costs at the city or campus level. Costs vary between providers and locations." }, { title: "Official requirements", text: "Check admissions directly with the institution and immigration requirements on the official government website." }].map((item, i) => <article className="country-info-block" key={item.title}><span className="eyebrow"><i />0{i + 1} / Compare</span><h3>{item.title}</h3><p>{item.text}</p></article>)}</div></div></section>
    <FAQList items={destinationFAQs as [string, string][]} title="Study abroad: common questions" />
    <CTASection title="Let’s find a destination that fits your plans." copy="Bring your questions and we’ll help you work through the next useful step." button="Talk with a counsellor" />
  </>;
}
