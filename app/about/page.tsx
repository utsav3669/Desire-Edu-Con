import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import Picture from "@/components/Picture";
import SectionHeading from "@/components/SectionHeading";
import Testimonials from "@/components/Testimonials";
import CTASection from "@/components/CTASection";
import { pageMetadata } from "@/lib/metadata";
import { site, testimonials } from "@/lib/content";
import { getPublishedRecord, getPublishedRecords } from "@/lib/cms/public";
import { mergeAboutSections } from "@/lib/cms/about-sections";

export const metadata = pageMetadata("About Desire Educational Consultancy", "Learn about Desire Educational Consultancy, established in Kathmandu in 2015, its approach to student guidance and Managing Director Bhojraj Banjara.", "/about");

export default async function AboutPage() {
  const [aboutRecord, cmsTestimonials, cmsTeam] = await Promise.all([getPublishedRecord("about", "about"), getPublishedRecords("testimonials"), getPublishedRecords("team")]);
  const aboutData = aboutRecord?.data ?? {};
  const pageSections = mergeAboutSections(aboutData.sections);
  const establishmentYear = String(aboutData.establishmentYear ?? site.established);
  const companyDescription = String(aboutData.companyDescription ?? site.description);
  const vision = String(aboutData.vision ?? "Make global education more reachable.");
  const mission = String(aboutData.mission ?? "Turn complex information into clear next steps.");
  const goal = String(aboutData.goal ?? "Build a plan around the student.");
  const highlights = Array.isArray(aboutData.highlights) ? aboutData.highlights.filter((item): item is string => typeof item === "string") : ["One-to-one profile review", "Course-first planning", "Document and deadline organisation", "Clear official-source signposting"];
  const introImage = typeof aboutData.image === "string" && ((aboutData.image.startsWith("/") && !aboutData.image.startsWith("//")) || aboutData.image.startsWith("https://")) ? aboutData.image : "/images/about/tribhuvan-library.webp";
  const introImageAlt = String(aboutData.imageAlt ?? "University students studying in a library.");
  const directorRecord = cmsTeam?.find((record) => record.data.featured === true && record.data.active !== false);
  const directorData = directorRecord?.data ?? {};
  const directorName = typeof directorData.name === "string" ? directorData.name : site.director;
  const directorRole = typeof directorData.designation === "string" ? directorData.designation : "Managing Director";
  const directorPhoto = typeof directorData.photo === "string" && (directorData.photo.startsWith("/") || directorData.photo.startsWith("https://")) ? directorData.photo : "/images/team/bhojraj-banjara.jpg";
  const directorPhotoAlt = typeof directorData.photoAlt === "string" ? directorData.photoAlt : `Portrait of ${directorName}`;
  const storyItems = cmsTestimonials === null ? testimonials : cmsTestimonials.map((record) => {
    const data = record.data ?? {};
    return { name: record.title, quote: String(data.quote ?? ""), credential: String(data.credential ?? ""), institution: String(data.institution ?? ""), country: String(data.country ?? "") };
  }).filter((item) => item.quote.trim());
  const aboutDefaultOrder = Object.keys(pageSections);
  const savedAboutOrder = Array.isArray(aboutRecord?.data.sectionOrder) ? aboutRecord.data.sectionOrder.filter((key): key is string => typeof key === "string" && aboutDefaultOrder.includes(key)) : [];
  const aboutOrder = [...savedAboutOrder, ...aboutDefaultOrder].filter((key, index, list) => list.indexOf(key) === index);
  const order = (key: string) => aboutOrder.indexOf(key);
  return <main className="cms-page-order-flow">
    {pageSections.hero.visible !== false && (<section className="page-hero" style={{ order: order("hero") }}><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "About us" }]} /><span className="eyebrow"><i />{String(pageSections.hero.eyebrowPrefix)} {establishmentYear}</span><h1>{String(pageSections.hero.heading)}</h1><p>{companyDescription}</p></div><div className="page-hero-aside"><p>{String(pageSections.hero.aside)}</p></div></div></section>)}

    {pageSections.introduction.visible !== false && (<section id="who-we-are" className="section shell" style={{ order: order("introduction") }}><div className="about-intro"><div className="about-number"><strong>{establishmentYear}</strong><span>{String(pageSections.introduction.establishedLabel)}</span></div><div><span className="eyebrow"><i />{String(pageSections.introduction.eyebrow)}</span><h2>{String(pageSections.introduction.heading)}</h2>{pageSections.introduction.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}<p className="review-note">{String(pageSections.introduction.reviewNote)}</p></div></div></section>)}

    {pageSections.values.visible !== false && (<section className="section section-paper" style={{ order: order("values") }}><div className="shell"><SectionHeading eyebrow={String(pageSections.values.eyebrow)} title={String(pageSections.values.heading)} copy={String(pageSections.values.description)} /><div className="values-grid"><article className="value-card"><span>{String(pageSections.values.visionLabel)}</span><h3>{vision}</h3><p>{String(pageSections.values.visionCopy)}</p></article><article className="value-card"><span>{String(pageSections.values.missionLabel)}</span><h3>{mission}</h3><p>{String(pageSections.values.missionCopy)}</p></article><article className="value-card"><span>{String(pageSections.values.goalLabel)}</span><h3>{goal}</h3><p>{String(pageSections.values.goalCopy)}</p></article></div></div></section>)}

    {pageSections.reasons.visible !== false && (<section className="section shell" style={{ order: order("reasons") }}><div className="intro-grid"><figure className="intro-image"><Picture photo={introImage} alt={introImageAlt} width={900} /><span className="image-caption">{String(pageSections.reasons.imageCaption)}</span></figure><div className="intro-copy"><span className="eyebrow"><i />{String(pageSections.reasons.eyebrow)}</span><h2>{String(pageSections.reasons.heading)}</h2>{pageSections.reasons.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}<div className="intro-facts">{highlights.map((item) => <span key={item}>{item}</span>)}</div><Link className="text-link" href={String(pageSections.reasons.linkUrl)}>{String(pageSections.reasons.linkLabel)} <ArrowUpRight size={16} /></Link></div></div></section>)}

    {pageSections.director.visible !== false && (<section id="our-team" className="section section-blue" style={{ order: order("director") }}><div className="shell director-message"><div className="director-card"><img className="director-photo" src={directorPhoto} alt={directorPhotoAlt} width={600} height={750} loading="lazy" /><h3>{directorName}</h3><span>{directorRole}</span></div><div className="director-prose"><span className="eyebrow"><i />{String(pageSections.director.eyebrow)}</span><h2>“{String(pageSections.director.quote)}”</h2>{pageSections.director.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}<p><strong>{directorName}</strong><br />{directorRole}, Desire Educational Consultancy</p><p className="review-note">{String(pageSections.director.reviewNote)}</p></div></div></section>)}

    {pageSections.stories.visible !== false && (<section id="student-stories" className="section story-section" style={{ order: order("stories") }}><div className="shell story-layout"><div className="story-heading"><span className="eyebrow"><i />{String(pageSections.stories.eyebrow)}</span><h2>{String(pageSections.stories.heading)}</h2><p>{String(pageSections.stories.description)}</p></div><Testimonials items={storyItems} /></div><div className="shell student-story-list"><div className="related-list student-story-credits">{storyItems.map((t) => <span className="student-story-credit" key={t.name}>{t.name} <span>· {t.institution}, {t.country}</span></span>)}</div></div></section>)}

    {pageSections.process.visible !== false && (<section className="section shell" style={{ order: order("process") }}><SectionHeading eyebrow={String(pageSections.process.eyebrow)} title={String(pageSections.process.heading)} /><div className="timeline">{pageSections.process.steps.map((item, index) => <div className="timeline-card" key={`${item}-${index}`}><b>{String(index + 1).padStart(2, "0")}</b><span>{item}</span></div>)}</div></section>)}
    {pageSections.profile.visible !== false && (<section className="section section-paper" style={{ order: order("profile") }}><div className="shell"><SectionHeading eyebrow={String(pageSections.profile.eyebrow)} title={String(pageSections.profile.heading)} copy={String(pageSections.profile.description)} /></div></section>)}
    {pageSections.callToAction.visible !== false && <div style={{ order: order("callToAction") }}><CTASection title={String(pageSections.callToAction.title)} copy={String(pageSections.callToAction.copy)} button={String(pageSections.callToAction.button)} href={String(pageSections.callToAction.href)} /></div>}
  </main>;
}
