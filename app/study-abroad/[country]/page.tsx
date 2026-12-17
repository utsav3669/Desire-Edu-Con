import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, BookOpen, GraduationCap, MapPin } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import Picture from "@/components/Picture";
import FAQList from "@/components/FAQList";
import EnquiryForm from "@/components/EnquiryForm";
import CTASection from "@/components/CTASection";
import JsonLd from "@/components/JsonLd";
import { countries, institutions, site } from "@/lib/content";
import { destinationGuides } from "@/lib/guide-content";
import { breadcrumbSchema, pageMetadata } from "@/lib/metadata";
import { getPublishedRecord, getPublishedRecords } from "@/lib/cms/public";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

type Country = typeof countries[number];

function text(value: unknown, fallback: string) { return typeof value === "string" && value.trim() ? value.trim() : fallback; }
function stringList(value: unknown, fallback: string[]) { return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : fallback; }
function faqList(value: unknown, fallback: [string, string][]): [string, string][] {
  if (!Array.isArray(value)) return fallback;
  return value.filter((item): item is [string, string] => Array.isArray(item) && item.length >= 2 && typeof item[0] === "string" && typeof item[1] === "string").map((item) => [item[0], item[1]]);
}
function safePublicImage(value: unknown, fallback: string) {
  if (typeof value !== "string") return fallback;
  const image = value.trim();
  return (image.startsWith("/") && !image.startsWith("//")) || image.startsWith("https://") ? image : fallback;
}
function safeExternalUrl(value: unknown) {
  if (typeof value !== "string") return "";
  try { const url = new URL(value); return url.protocol === "https:" ? url.toString() : ""; } catch { return ""; }
}

async function resolveCountry(slug: string): Promise<Country | null> {
  const fallback = countries.find((item) => item.slug === slug);
  const record = await getPublishedRecord("destinations", slug);
  if (!record) return fallback ?? null;
  const data = record.data ?? {};
  return {
    ...fallback,
    slug: record.slug ?? slug,
    name: record.title,
    short: text(data.short, fallback?.short ?? record.title),
    formal: text(data.formal, fallback?.formal ?? record.title),
    code: text(data.code, fallback?.code ?? ""),
    flag: text(data.flag, fallback?.flag ?? ""),
    city: text(data.city, fallback?.city ?? ""),
    image: safePublicImage(data.image, fallback?.image ?? "/images/hero/india-university-campus-poster-960.webp"),
    imageAlt: text(data.imageAlt, fallback?.imageAlt ?? `Study options in ${record.title}`),
    accent: text(data.accent, fallback?.accent ?? `Explore study options in ${record.title}.`),
    intro: text(data.intro, fallback?.intro ?? `Explore study options and official guidance for ${record.title}.`),
    system: text(data.system, fallback?.system ?? "Study structures and entry requirements vary by institution and course."),
    reasons: stringList(data.reasons, fallback?.reasons ?? []),
    courses: stringList(data.courses, fallback?.courses ?? []),
    institutions: stringList(data.institutions, fallback?.institutions ?? []),
    officialStudy: safeExternalUrl(data.officialStudy) || fallback?.officialStudy || "",
    officialStudyLabel: text(data.officialStudyLabel, fallback?.officialStudyLabel ?? "Official study information"),
    officialVisa: safeExternalUrl(data.officialVisa) || fallback?.officialVisa || "",
    officialLabel: text(data.officialLabel, fallback?.officialLabel ?? "Official immigration information"),
    visaSummary: text(data.visaSummary, fallback?.visaSummary ?? "Check current study and immigration requirements with the relevant official authorities."),
    faqs: faqList(data.faqs, fallback?.faqs as [string, string][] ?? []),
  } as Country;
}

export function generateStaticParams() { return countries.map((country) => ({ country: country.slug })); }
export async function generateMetadata({ params }: { params: { country: string } }) {
  const country = await resolveCountry(params.country);
  if (!country) return {};
  return pageMetadata(`Study in ${country.name} from Nepal`, `${country.intro} Explore universities, course areas, application planning and official student visa guidance for ${country.name}.`, `/study-abroad/${country.slug}`, country.image);
}

export default async function CountryPage({ params }: { params: { country: string } }) {
  const [country, pageRecord] = await Promise.all([resolveCountry(params.country), getPublishedRecord("pages", "destination-detail")]);
  if (!country) notFound();
  const sections = mergeRoutePageSections("destination-detail", pageRecord?.data?.sections);
  const related = institutions.filter((uni) => uni.slug === country.slug).slice(0,8);
  const cmsFaqs = await getPublishedRecords("faqs");
  const destinationFaqs = cmsFaqs?.filter((item) => item.data?.destination === country.slug).map((item) => [String(item.data.question ?? item.title), String(item.data.answer ?? "")] as [string, string]).filter((item) => item[1].trim()) ?? [];
  const faqs = destinationFaqs.length ? destinationFaqs : country.faqs as [string,string][];
  const guides = destinationGuides[country.slug] || [];
  const crumbs = [{ label: "Study abroad", href: "/study-abroad" }, { label: country.name }];
  const pageSchema = { "@context": "https://schema.org", "@type": "WebPage", name: `Study in ${country.name} from Nepal`, description: country.intro, url: `${site.domain}/study-abroad/${country.slug}`, dateModified: "2026-12-08", about: { "@type": "Country", name: country.formal }, mainEntity: { "@type": "ItemList", name: `Institutions listed for ${country.name}`, itemListElement: related.map((uni, i) => ({ "@type": "ListItem", position: i + 1, name: uni.name })) } };
  const breadcrumbs = breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Study abroad", item: `${site.domain}/study-abroad` }, { name: country.name, item: `${site.domain}/study-abroad/${country.slug}` }]);
  return <>
    <JsonLd data={pageSchema} /><JsonLd data={breadcrumbs} />
    {sections.hero.visible !== false && <section className="country-hero"><Picture photo={country.image} alt={country.imageAlt} width={1800} priority /><div className="shell country-hero-copy"><Breadcrumb items={crumbs} /><span className="eyebrow"><i />{String(sections.hero.eyebrowPrefix)} · {country.flag} {country.short}</span><h1>{String(sections.hero.titlePrefix)} {country.short === "USA" ? "the USA" : country.name}{String(sections.hero.titleSuffix)}</h1><p>{country.accent} {country.intro}</p><div className="country-meta"><span><MapPin size={14} /> {country.city} {String(sections.hero.metaLocationSuffix)}</span><span><BookOpen size={14} /> {String(sections.hero.metaLevels)}</span><span><GraduationCap size={14} /> {String(sections.hero.metaApproach)}</span></div></div></section>}

    {sections.introduction.visible !== false && <section className="section shell"><div className="country-intro-grid"><div className="country-intro-aside"><span className="eyebrow"><i />{String(sections.introduction.eyebrowPrefix)} {country.name}</span><strong>{country.accent}</strong><p>{country.system}</p></div><div><h2>{String(sections.introduction.heading)}</h2><p>{country.intro} {String(sections.introduction.supportingCopy)}</p><div className="country-reasons">{country.reasons.map((reason) => <div className="reason-item" key={reason}>{reason}</div>)}</div></div></div></section>}

    {sections.topics.visible !== false && guides.length > 0 && <section className="section section-paper"><div className="shell"><div className="section-heading"><div><span className="eyebrow"><i />{String(sections.topics.eyebrow)}</span><h2>{String(sections.topics.heading)}</h2><p>{String(sections.topics.description)}</p></div><div className="section-heading-action"><Link className="text-link" href="/plan-your-finances">{String(sections.topics.financeLink)} <ArrowUpRight size={16} /></Link></div></div><div className="destination-topic-grid">{guides.map((guide) => <Link className="destination-topic-card" key={guide.slug} href={`/study-abroad/${country.slug}/${guide.slug}`}><span className="eyebrow"><i />{guide.eyebrow}</span><h3>{guide.title}</h3><p>{guide.intro}</p><span className="text-link">Open guide <ArrowUpRight size={14} /></span></Link>)}</div></div></section>}

    {sections.countryGuides.visible !== false && <section className="section section-paper"><div className="shell"><div className="country-section-grid">{(Array.isArray(sections.countryGuides.rows) ? sections.countryGuides.rows : []).map((row, index) => <article className="country-info-block" key={`${String(row.number)}-${index}`}><span className="eyebrow"><i />{String(row.number)} / {String(row.eyebrow)}</span><h3>{String(row.heading)}</h3><p>{String(row.description)}</p>{index === 0 && <div className="course-chips">{country.courses.map((course) => <span className="course-chip" key={course}>{course}</span>)}</div>}{typeof row.subheading === "string" && <><h3 style={{ marginTop: 24 }}>{row.subheading}</h3><p>{String(row.subdescription)}</p></>}{typeof row.additional === "string" && <p>{row.additional}</p>}</article>)}</div>
    {sections.official.visible !== false && <div className="official-panel"><div><h3>{String(sections.official.heading)}</h3><p>{country.visaSummary} {String(sections.official.disclaimerSuffix)}</p></div><div className="official-links"><a className="button button-outline" href={country.officialStudy} target="_blank" rel="noreferrer">{country.officialStudyLabel || String(sections.official.studyButtonFallback)} <ArrowUpRight size={16} /></a><a className="button button-primary" href={country.officialVisa} target="_blank" rel="noreferrer">{country.officialLabel} <ArrowUpRight size={16} /></a></div></div>}
    {sections.review.visible !== false && <p className="review-note">{String(sections.review.text)}</p>}
    </div></section>}

    {sections.universities.visible !== false && <section className="section shell"><div className="section-heading"><div><span className="eyebrow"><i />{String(sections.universities.eyebrow)}</span><h2>{String(sections.universities.headingPrefix)} {country.name}.</h2><p>{String(sections.universities.description)}</p></div><div className="section-heading-action"><Link className="text-link" href={`/universities?country=${encodeURIComponent(country.short)}`}>{String(sections.universities.linkLabel)} <ArrowUpRight size={16} /></Link></div></div><div className="related-list">{related.map((uni) => <Link key={uni.name} href={`/universities?country=${encodeURIComponent(country.short)}&q=${encodeURIComponent(uni.name)}`}>{uni.name}</Link>)}</div></section>}

    {sections.faqs.visible !== false && <FAQList items={faqs} title={`${String(sections.faqs.titlePrefix)} ${country.name}: ${String(sections.faqs.titleSuffix)}`} />}
    {sections.enquiry.visible !== false && <section className="form-section"><div className="shell form-layout"><div className="form-intro"><span className="eyebrow"><i />{String(sections.enquiry.eyebrow)}</span><h2>{String(sections.enquiry.headingPrefix)} {country.name}.</h2><p>{String(sections.enquiry.copy)}</p><p className="review-note">{String(sections.enquiry.reviewNote)}</p></div><EnquiryForm destination={country.name} /></div></section>}
    {sections.callToAction.visible !== false && <CTASection title={`${String(sections.callToAction.titlePrefix)} ${country.name}.`} copy={String(sections.callToAction.copy)} button={String(sections.callToAction.button)} href={String(sections.callToAction.href)} />}
  </>;
}
