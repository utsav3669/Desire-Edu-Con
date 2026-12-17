import Link from "next/link";
import { ArrowRight, ArrowUpRight, Search, BookOpen, Coins, FileCheck2, HeartHandshake, Plane, UsersRound } from "lucide-react";
import Reveal from "@/components/Reveal";
import Picture from "@/components/Picture";
import HeroVideoBackground from "@/components/HeroVideoBackground";
import StudentLifeVideo from "@/components/StudentLifeVideo";
import SectionHeading from "@/components/SectionHeading";
import Testimonials from "@/components/Testimonials";
import OfficeLocations from "@/components/OfficeLocations";
import GlobalDestinations from "@/components/GlobalDestinations";
import JsonLd from "@/components/JsonLd";
import { countries, institutions, posts, processSteps, services, site } from "@/lib/content";
import { getPublishedRecord, getPublishedRecords, getPublicSiteSettings } from "@/lib/cms/public";
import { homepageSectionDefaults, mergeHomepageSections } from "@/lib/cms/homepage-sections";

function text(value: unknown, fallback: string) { return typeof value === "string" && value.trim() ? value.trim() : fallback; }
function safeHref(value: unknown, fallback: string) { const href = typeof value === "string" ? value.trim() : ""; return (href.startsWith("/") && !href.startsWith("//")) || href.startsWith("https://") ? href : fallback; }
function safeMedia(value: unknown, fallback: string) { const path = typeof value === "string" ? value.trim() : ""; return (path.startsWith("/") && !path.startsWith("//")) || path.startsWith("https://") ? path : fallback; }
function strings(value: unknown, fallback: readonly string[]) { return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [...fallback]; }
function items(value: unknown, fallback: readonly Record<string, unknown>[]) { return Array.isArray(value) ? value.filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object" && !Array.isArray(item))) : [...fallback]; }
function contentText(section: Record<string, unknown>, key: string, fallback: string) { return text(section[key], fallback); }
function contentLink(section: Record<string, unknown>, key: string, fallback: string) { return safeHref(section[key], fallback); }
function contentMedia(section: Record<string, unknown>, key: string, fallback: string) { return safeMedia(section[key], fallback); }
function shown(section: Record<string, unknown>) { return section.visible !== false; }
function richHeading(value: string, phrase: string) { const index = value.indexOf(phrase); return index < 0 ? value : <>{value.slice(0, index)}<span className="blue-word">{phrase}</span>{value.slice(index + phrase.length)}</>; }

export default async function HomePage() {
  const [homepage, cmsServices, cmsPosts, cmsTestimonials, cmsDestinations, cmsUniversities, cmsBranches, siteInfo] = await Promise.all([
    getPublishedRecord("homepage", "homepage").catch(() => null), getPublishedRecords("services"), getPublishedRecords("blogPosts"),
    getPublishedRecords("testimonials"), getPublishedRecords("destinations"), getPublishedRecords("universities"),
    getPublishedRecords("branches"), getPublicSiteSettings(),
  ]);
  const officeBranches = cmsBranches?.flatMap((record) => {
    const data = record.data ?? {};
    if (data.verified !== true || String(data.name ?? record.title).toLowerCase() === "head office") return [];
    return [{ name: String(data.name ?? record.title), address: String(data.address ?? ""), phone: String(data.phone ?? ""), internationalPhone: String(data.internationalPhone ?? ""), email: String(data.email ?? ""), directionsUrl: String(data.directionsUrl ?? "") }];
  }) ?? [];
  const testimonialItems = cmsTestimonials === null ? undefined : cmsTestimonials.map((record) => {
    const data = record.data ?? {};
    return { name: record.title, quote: String(data.quote ?? ""), credential: String(data.credential ?? ""), institution: String(data.institution ?? ""), country: String(data.country ?? "") };
  }).filter((item) => item.quote.trim());
  const journalPosts = cmsPosts === null ? posts : cmsPosts.map((record) => ({ ...(record.data as typeof posts[number]), title: record.title, slug: record.slug ?? "" }));
  const homepageServices = cmsServices === null ? services : cmsServices.filter((record) => record.data?.homepageVisible !== false).map((record) => ({ ...record.data, slug: record.slug ?? "", name: record.title, eyebrow: String(record.data?.eyebrow ?? "Service"), image: String(record.data?.image ?? "/images/services/admission-counselling.webp"), imageAlt: String(record.data?.imageAlt ?? ""), intro: String(record.data?.intro ?? "") }));
  const homepageCountries = cmsDestinations === null ? countries : cmsDestinations.map((record) => {
    const fallback = countries.find((item) => item.slug === record.slug);
    const data = record.data ?? {};
    const imageValue = typeof data.image === "string" ? data.image : fallback?.image;
    const image = imageValue && ((imageValue.startsWith("/") && !imageValue.startsWith("//")) || imageValue.startsWith("https://")) ? imageValue : "/images/hero/india-university-campus-poster-960.webp";
    return { slug: record.slug ?? "", name: record.title, short: String(data.short ?? fallback?.short ?? record.title), image, imageAlt: String(data.imageAlt ?? fallback?.imageAlt ?? `Study options in ${record.title}`) };
  }).filter((item) => item.slug);
  const homeUniversityNames = cmsUniversities === null ? null : cmsUniversities.filter((record) => record.data?.featured === true).map((record) => record.title);
  const sectionDefaults = homepageSectionDefaults as unknown as Record<string, Record<string, unknown>>;
  const sections = mergeHomepageSections(homepage?.data?.sections) as unknown as Record<string, Record<string, unknown>>;
  const section = (key: string) => ({ ...sectionDefaults[key], ...sections[key] });
  const legacyHero = (homepage?.data ?? {}) as Record<string, unknown>;
  const hero = section("hero");
  if (!homepage?.data?.sections || typeof homepage.data.sections !== "object" || !("hero" in homepage.data.sections)) {
    hero.titleLine1 = legacyHero.heroTitleLine1 ?? hero.titleLine1; hero.titleLine2 = legacyHero.heroTitleLine2 ?? hero.titleLine2;
    hero.titleAccent = legacyHero.heroTitleAccent ?? hero.titleAccent; hero.eyebrow = legacyHero.heroLabel ?? hero.eyebrow;
    hero.description = legacyHero.heroDescription ?? hero.description; hero.primaryCta = legacyHero.primaryCta ?? hero.primaryCta;
    hero.primaryUrl = legacyHero.primaryUrl ?? hero.primaryUrl; hero.secondaryCta = legacyHero.secondaryCta ?? hero.secondaryCta;
    hero.secondaryUrl = legacyHero.secondaryUrl ?? hero.secondaryUrl; hero.backgroundVideos = legacyHero.backgroundVideos ?? hero.backgroundVideos;
    hero.videoPoster = legacyHero.videoPoster ?? hero.videoPoster;
  }
  const heroVideos = strings(hero.backgroundVideos, []).map((video) => safeMedia(video, "")).filter(Boolean);
  const heroLabel = contentText(hero, "eyebrow", "");
  const heroLineOne = contentText(hero, "titleLine1", "");
  const heroLineTwo = contentText(hero, "titleLine2", "");
  const heroAccent = contentText(hero, "titleAccent", "");
  const heroDescription = contentText(hero, "description", "");
  const primaryCta = contentText(hero, "primaryCta", "");
  const primaryUrl = contentLink(hero, "primaryUrl", "/study-abroad");
  const secondaryCta = contentText(hero, "secondaryCta", "");
  const secondaryUrl = contentLink(hero, "secondaryUrl", "/contact");
  const staticSelected = ["Southern Utah University", "University of New Mexico", "Youngstown State University", "University of Findlay", "Australian Catholic University", "University College Dublin", "York University", "University of Auckland", "BPP University"];
  const selected = homeUniversityNames === null ? staticSelected : homeUniversityNames;
  const prioritySlugs = ["new-zealand", "usa"];
  const priorityCountries = homepageCountries.filter((country) => prioritySlugs.includes(country.slug)).sort((a, b) => prioritySlugs.indexOf(a.slug) - prioritySlugs.indexOf(b.slug));
  const otherCountries = homepageCountries.filter((country) => !prioritySlugs.includes(country.slug));
  const destinationSummaries = section("destinations").summaries as Record<string, string>;
  const intro = section("introduction");
  const servicesSection = section("services");
  const destinationSection = section("destinations");
  const courseSection = section("courseFinder");
  const financeSection = section("finances");
  const scholarshipSection = section("scholarships");
  const universitySection = section("universities");
  const testimonialSection = section("testimonials");
  const whySection = section("whyDesire");
  const processSection = section("process");
  const documentsSection = section("financialDocuments");
  const arrivalSection = section("arrivalSupport");
  const parentSection = section("parents");
  const appointmentSection = section("appointments");
  const journalSection = section("journal");
  const studentVideoSection = section("studentVideo");
  const officeSection = section("offices");
  const globalMapSection = section("globalDestinations");
  const courseCards = items(courseSection.cards, []);
  const financeLinks = items(financeSection.links, []);
  const documentLinks = items(documentsSection.relatedLinks, []);
  const arrivalLinks = items(arrivalSection.links, []);
  const homeSchema = { "@context": "https://schema.org", "@type": "WebSite", name: site.shortName, url: site.domain, potentialAction: { "@type": "SearchAction", target: `${site.domain}/universities?q={search_term_string}`, "query-input": "required name=search_term_string" } };
  return <>
    <JsonLd data={homeSchema} />
    {shown(hero) && <section className="hero home-hero">
      <HeroVideoBackground playWhenVisible clips={heroVideos} poster={contentMedia(hero, "videoPoster", "/images/hero/india-university-campus-poster-960.webp")} />
      <div className="shell hero-inner"><div className="hero-grid"><div className="hero-copy">
        <span className="eyebrow"><i />{heroLabel}</span>
        <h1 className="hero-title"><span className="hero-title-line">{heroLineOne}</span><span className="hero-title-line">{heroLineTwo} <span className="hero-title-accent">{heroAccent}</span></span></h1>
        <p>{heroDescription}</p>
        <div className="hero-actions"><Link className="button button-primary" href={primaryUrl}>{primaryCta} <ArrowUpRight size={17} /></Link><Link className="button button-outline" href={secondaryUrl}>{secondaryCta} <ArrowUpRight size={17} /></Link></div>
      </div><div className="hero-visual"><span className="hero-index"><i />{contentText(hero, "visualLabel", "A CLEAR NEXT STEP")}</span></div></div></div>
    </section>}

    {shown(intro) && <section className="section section-paper"><div className="shell intro-grid">
      <Reveal className="intro-image"><Picture photo={contentMedia(intro, "image", "/images/about/advising-session.webp")} alt={contentText(intro, "imageAlt", "")} width={900} /><span className="image-caption">{contentText(intro, "imageCaption", "")}</span></Reveal>
      <Reveal className="intro-copy" delay={.08}><span className="eyebrow"><i />{contentText(intro, "eyebrow", "")}</span><h2>{contentText(intro, "heading", "")}</h2>{strings(intro.paragraphs, []).map((paragraph, index) => <p key={index}>{paragraph}</p>)}<div className="intro-facts">{strings(intro.highlights, []).map((fact) => <span key={fact}>{fact}</span>)}</div><Link href={contentLink(intro, "linkUrl", "/about")} className="text-link">{contentText(intro, "linkLabel", "")} <ArrowRight size={16} /></Link></Reveal>
    </div></section>}

    {shown(servicesSection) && <section className="section shell">
      <SectionHeading eyebrow={contentText(servicesSection, "eyebrow", "Services")} title={richHeading(contentText(servicesSection, "heading", ""), "study plan.")} copy={contentText(servicesSection, "description", "")} action={<Link href={contentLink(servicesSection, "linkUrl", "/services")} className="text-link">{contentText(servicesSection, "linkLabel", "")} <ArrowRight size={16} /></Link>} />
      <div className="home-service-grid">{homepageServices.map((service, i) => <Reveal key={service.slug} delay={i * .035}><Link className="home-service-card" href={`/services/${service.slug}`}><div className="home-service-image"><Picture photo={service.image} alt={service.imageAlt} width={650} /><span className="home-service-number">{String(i + 1).padStart(2, "0")}</span><span className="home-service-arrow"><ArrowUpRight size={17} /></span></div><div className="home-service-copy"><span className="service-eyebrow">{service.eyebrow}</span><h3>{service.name}</h3><p>{service.intro.split(". ")[0]}.</p></div></Link></Reveal>)}</div>
    </section>}

    {shown(destinationSection) && <section className="section section-paper"><div className="shell">
      <SectionHeading eyebrow={contentText(destinationSection, "eyebrow", "")} title={richHeading(contentText(destinationSection, "heading", ""), "United States.")} copy={contentText(destinationSection, "description", "")} action={<Link href={contentLink(destinationSection, "linkUrl", "/study-abroad")} className="text-link">{contentText(destinationSection, "linkLabel", "")} <ArrowRight size={16} /></Link>} />
      <div className="home-destination-grid">{priorityCountries.map((country, i) => <Reveal key={country.slug} delay={i * .05}><Link className="home-destination-card" href={`/study-abroad/${country.slug}`}><Picture photo={country.image} alt={country.imageAlt} width={950} /><span className="home-destination-content"><span className="home-destination-label">{contentText(destinationSection, "cardEyebrow", "Key destination")}</span><h3>{country.name}</h3><p>{destinationSummaries[country.slug] ?? ""}</p><span className="home-destination-cta">{contentText(destinationSection, "cardLinkLabel", "Explore study options")} <ArrowUpRight size={16} /></span></span></Link></Reveal>)}</div>
      <div className="other-destinations"><span>{contentText(destinationSection, "otherLabel", "")}</span><div>{otherCountries.map((country) => <Link href={`/study-abroad/${country.slug}`} key={country.slug}>{country.name}<ArrowUpRight size={13} /></Link>)}</div></div><p className="home-destination-note">{contentText(destinationSection, "note", "")}</p>
    </div></section>}

    {shown(courseSection) && <section className="section shell"><SectionHeading eyebrow={contentText(courseSection, "eyebrow", "")} title={richHeading(contentText(courseSection, "heading", ""), "fits you.")} copy={contentText(courseSection, "description", "")} action={<Link href={contentLink(courseSection, "linkUrl", "/courses")} className="text-link">{contentText(courseSection, "linkLabel", "")} <ArrowRight size={16} /></Link>} /><div className="home-feature-grid">{courseCards.map((card, index) => { const Icon = card.icon === "search" ? Search : BookOpen; return <Link className="home-feature-card" href={safeHref(card.href, "/courses")} key={`${String(card.title)}-${index}`}><Icon size={23} /><h3>{String(card.title ?? "")}</h3><p>{String(card.description ?? "")}</p><span className="text-link">{String(card.linkLabel ?? "")} <ArrowRight size={14} /></span></Link>; })}</div></section>}

    {shown(financeSection) && <section className="section section-paper"><div className="shell home-finance-feature"><div><span className="eyebrow"><i />{contentText(financeSection, "eyebrow", "")}</span><h2>{contentText(financeSection, "heading", "")}</h2><p>{contentText(financeSection, "description", "")}</p><Link className="button button-primary" href={contentLink(financeSection, "linkUrl", "/plan-your-finances")}>{contentText(financeSection, "linkLabel", "")} <ArrowRight size={16} /></Link></div><div className="home-finance-links">{financeLinks.map((item, index) => { const Icon = item.icon === "readiness" ? HeartHandshake : item.icon === "documents" ? FileCheck2 : Coins; return <Link href={safeHref(item.href, "/plan-your-finances")} key={`${String(item.label)}-${index}`}><Icon size={18} />{String(item.label ?? "")} <ArrowRight size={14} /></Link>; })}</div></div></section>}

    {shown(scholarshipSection) && <section className="section shell"><SectionHeading eyebrow={contentText(scholarshipSection, "eyebrow", "")} title={contentText(scholarshipSection, "heading", "")} copy={contentText(scholarshipSection, "description", "")} action={<Link href={contentLink(scholarshipSection, "linkUrl", "/scholarships")} className="text-link">{contentText(scholarshipSection, "linkLabel", "")} <ArrowRight size={16} /></Link>} /><div className="home-scholarship-strip"><div><span className="eyebrow"><i />{contentText(scholarshipSection, "noteEyebrow", "")}</span><h3>{contentText(scholarshipSection, "noteHeading", "")}</h3></div><Link className="button button-outline" href={contentLink(scholarshipSection, "buttonUrl", "/scholarships")}>{contentText(scholarshipSection, "buttonLabel", "")} <ArrowUpRight size={16} /></Link></div></section>}

    {shown(universitySection) && <section className="section shell"><SectionHeading eyebrow={contentText(universitySection, "eyebrow", "")} title={contentText(universitySection, "heading", "")} copy={contentText(universitySection, "description", "")} action={<Link href={contentLink(universitySection, "linkUrl", "/universities")} className="text-link">{contentText(universitySection, "linkLabel", "")} <ArrowRight size={16} /></Link>} />
      <div className="university-preview"><div><span className="eyebrow"><i />{contentText(universitySection, "introEyebrow", "")}</span><h3>{contentText(universitySection, "introHeading", "")}</h3><p>{contentText(universitySection, "introDescription", "")}</p><form className="home-uni-search" action="/universities" method="get"><label className="sr-only" htmlFor="home-university-search">{contentText(universitySection, "searchPlaceholder", "Search institutions")}</label><input id="home-university-search" name="q" type="search" placeholder={contentText(universitySection, "searchPlaceholder", "")} /><label className="sr-only" htmlFor="home-university-country">Choose a destination</label><select id="home-university-country" name="country" defaultValue=""><option value="">All destinations</option>{countries.map((country) => <option key={country.short} value={country.short}>{country.short}</option>)}</select><button className="button button-outline" type="submit"><Search size={15} />{contentText(universitySection, "searchButton", "Search directory")} <ArrowUpRight size={15} /></button></form></div><div><div className="uni-name-grid">{selected.map((name) => <span className="uni-name" key={name}><i>{name.split(" ").map((v) => v[0]).join("").slice(0,2)}</i>{name}</span>)}</div><p className="uni-disclaimer">{contentText(universitySection, "disclaimer", "")}</p></div></div>
    </section>}

    {shown(testimonialSection) && <section className="section story-section"><div className="shell story-layout"><div className="story-heading"><span className="eyebrow"><i />{contentText(testimonialSection, "eyebrow", "")}</span><h2>{contentText(testimonialSection, "heading", "")}</h2><p>{contentText(testimonialSection, "description", "")}</p><Link href={contentLink(testimonialSection, "linkUrl", "/about#student-stories")} className="text-link">{contentText(testimonialSection, "linkLabel", "")} <ArrowRight size={16} /></Link></div><Testimonials items={testimonialItems} /></div></section>}

    {shown(officeSection) && <OfficeLocations branches={officeBranches} content={{ eyebrow: contentText(officeSection, "eyebrow", "Visit Desire"), headingLead: contentText(officeSection, "headingLead", "Our Kathmandu"), headingAccent: contentText(officeSection, "headingAccent", "head office."), description: contentText(officeSection, "description", ""), officeEyebrow: contentText(officeSection, "officeEyebrow", "HEAD OFFICE"), officeName: contentText(officeSection, "officeName", "Kathmandu Office"), directionsLabel: contentText(officeSection, "directionsLabel", "Get Directions"), directionsUrl: contentLink(officeSection, "directionsUrl", "https://maps.app.goo.gl/cZUoShkdEvpEDvaw6"), mapNote: contentText(officeSection, "mapNote", ""), address: siteInfo.address, phone: siteInfo.phone, internationalPhone: siteInfo.internationalPhone, email: siteInfo.email }} />}

    {shown(whySection) && <section className="section section-paper"><div className="shell home-why-grid"><div><span className="eyebrow"><i />{contentText(whySection, "eyebrow", "")}</span><h2>{contentText(whySection, "heading", "")}</h2><p>{contentText(whySection, "description", "")}</p><Link href={contentLink(whySection, "linkUrl", "/about")} className="text-link">{contentText(whySection, "linkLabel", "")} <ArrowRight size={15} /></Link></div><div className="home-why-list">{strings(whySection.points, []).map((point) => <span key={point}>{point}</span>)}</div></div></section>}

    {shown(processSection) && <section className="section shell home-process-section"><SectionHeading eyebrow={contentText(processSection, "eyebrow", "")} title={contentText(processSection, "heading", "")} copy={contentText(processSection, "description", "")} /><div className="process-grid">{strings(processSection.steps, []).map((step, index) => <div className="process-step" key={`${step}-${index}`}><b>{String(index + 1).padStart(2, "0")}</b><span>{step}</span></div>)}</div><div style={{ marginTop: 28 }}><Link href={contentLink(processSection, "linkUrl", "/services")} className="text-link">{contentText(processSection, "linkLabel", "")} <ArrowRight size={16} /></Link></div></section>}

    {shown(documentsSection) && <section className="section section-paper"><div className="shell home-support-grid"><div><span className="eyebrow"><i />{contentText(documentsSection, "eyebrow", "")}</span><h2>{contentText(documentsSection, "heading", "")}</h2><p>{contentText(documentsSection, "description", "")}</p><Link className="text-link" href={contentLink(documentsSection, "linkUrl", "/plan-your-finances/financial-documents")}>{contentText(documentsSection, "linkLabel", "")} <ArrowRight size={15} /></Link></div><div className="home-support-links">{documentLinks.map((item, index) => <Link href={safeHref(item.href, "/plan-your-finances")} key={`${String(item.label)}-${index}`}>{String(item.label ?? "")} <ArrowRight size={15} /></Link>)}</div></div></section>}

    {shown(arrivalSection) && <section className="section section-paper"><div className="shell home-support-grid"><div><Plane size={25} /><span className="eyebrow"><i />{contentText(arrivalSection, "eyebrow", "")}</span><h2>{contentText(arrivalSection, "heading", "")}</h2><p>{contentText(arrivalSection, "description", "")}</p></div><div className="home-support-links">{arrivalLinks.map((item, index) => <Link href={safeHref(item.href, "/prepare")} key={`${String(item.label)}-${index}`}>{String(item.label ?? "")} <ArrowRight size={15} /></Link>)}</div></div></section>}

    {shown(parentSection) && <section className="section section-paper"><div className="shell home-parent-cta"><div><UsersRound size={25} /><span className="eyebrow"><i />{contentText(parentSection, "eyebrow", "")}</span><h2>{contentText(parentSection, "heading", "")}</h2><p>{contentText(parentSection, "description", "")}</p></div><Link className="button button-primary" href={contentLink(parentSection, "linkUrl", "/parents")}>{contentText(parentSection, "linkLabel", "")} <ArrowRight size={16} /></Link></div></section>}

    {shown(appointmentSection) && <section className="section shell home-booking-cta"><div><span className="eyebrow"><i />{contentText(appointmentSection, "eyebrow", "")}</span><h2>{contentText(appointmentSection, "heading", "")}</h2><p>{contentText(appointmentSection, "description", "")}</p></div><Link className="button button-primary" href={contentLink(appointmentSection, "linkUrl", "/appointments")}>{contentText(appointmentSection, "linkLabel", "")} <ArrowRight size={16} /></Link></section>}

    {shown(journalSection) && <section className="section section-paper"><div className="shell"><SectionHeading eyebrow={contentText(journalSection, "eyebrow", "")} title={contentText(journalSection, "heading", "")} copy={contentText(journalSection, "description", "")} action={<Link href={contentLink(journalSection, "linkUrl", "/blog")} className="text-link">{contentText(journalSection, "linkLabel", "")} <ArrowRight size={16} /></Link>} /><div className="journal-grid">{journalPosts.slice(0,3).map((post) => <article className="journal-card" key={post.slug}><Link className="journal-image" href={`/blog/${post.slug}`}><Picture photo={post.image} alt="" width={700} /></Link><div className="journal-meta">{post.category}<i />{new Date(post.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}</div><h3><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3><p>{post.excerpt}</p><div className="journal-footer"><span>{post.minutes} min read</span><Link href={`/blog/${post.slug}`} aria-label={`Read ${post.title}`}><ArrowUpRight size={16} /></Link></div></article>)}</div></div></section>}

    {shown(globalMapSection) && <GlobalDestinations content={{ eyebrow: contentText(globalMapSection, "eyebrow", ""), headingLine1: contentText(globalMapSection, "headingLine1", ""), headingLine2: contentText(globalMapSection, "headingLine2", ""), descriptionPrefix: contentText(globalMapSection, "descriptionPrefix", ""), primaryLabel: contentText(globalMapSection, "primaryLabel", ""), primaryUrl: contentLink(globalMapSection, "primaryUrl", "/contact"), secondaryLabel: contentText(globalMapSection, "secondaryLabel", ""), address: contentText(globalMapSection, "address", ""), phoneOne: contentText(globalMapSection, "phoneOne", ""), phoneOneInternational: contentText(globalMapSection, "phoneOneInternational", ""), phoneTwo: contentText(globalMapSection, "phoneTwo", ""), phoneTwoInternational: contentText(globalMapSection, "phoneTwoInternational", ""), originLabel: contentText(globalMapSection, "originLabel", ""), mapFooterLabel: contentText(globalMapSection, "mapFooterLabel", ""), signature: contentText(globalMapSection, "signature", "") }} />}

    {shown(studentVideoSection) && <section className="section section-paper home-video-section" aria-labelledby="home-video-heading"><div className="shell home-video-layout"><div className="home-video-copy"><span className="eyebrow"><i />{contentText(studentVideoSection, "eyebrow", "")}</span><h2 id="home-video-heading">{contentText(studentVideoSection, "heading", "")}</h2><p>{contentText(studentVideoSection, "description", "")}</p></div><StudentLifeVideo videoSrc={contentMedia(studentVideoSection, "video", "/assets/hero-video/students-campus-life.mp4")} posterSrc={contentMedia(studentVideoSection, "poster", "/images/hero/india-university-campus-poster-960.webp")} label={contentText(studentVideoSection, "label", "")} /></div></section>}  </>;
}
