import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import Picture from "@/components/Picture";
import HeroVideoBackground from "@/components/HeroVideoBackground";
import SectionHeading from "@/components/SectionHeading";
import Testimonials from "@/components/Testimonials";
import OfficeLocations from "@/components/OfficeLocations";
import GlobalDestinations from "@/components/GlobalDestinations";
import JsonLd from "@/components/JsonLd";
import { countries, services, site } from "@/lib/content";
import { getPublishedRecord, getPublishedRecords, getPublicSiteSettings } from "@/lib/cms/public";
import { homepageDisplayOrder, homepageSectionDefaults, mergeHomepageSections } from "@/lib/cms/homepage-sections";
import { slugify } from "@/lib/slugs";

function text(value: unknown, fallback: string) { return typeof value === "string" && value.trim() ? value.trim() : fallback; }
function safeHref(value: unknown, fallback: string) { const href = typeof value === "string" ? value.trim() : ""; return (href.startsWith("/") && !href.startsWith("//")) || href.startsWith("https://") ? href : fallback; }
function safeMedia(value: unknown, fallback: string) { const path = typeof value === "string" ? value.trim() : ""; return (path.startsWith("/") && !path.startsWith("//")) || path.startsWith("https://") ? path : fallback; }
function strings(value: unknown, fallback: readonly string[]) { return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [...fallback]; }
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
  const homepageServices = cmsServices === null ? services : cmsServices.filter((record) => record.data?.homepageVisible !== false).map((record) => ({ ...record.data, slug: record.slug ?? "", name: record.title, eyebrow: String(record.data?.eyebrow ?? "Service"), image: String(record.data?.image ?? "/images/services/admission-counselling.webp"), imageAlt: String(record.data?.imageAlt ?? ""), intro: String(record.data?.intro ?? "") }));
  const homepageCountries = cmsDestinations === null ? countries : cmsDestinations.map((record) => {
    const fallback = countries.find((item) => item.slug === record.slug);
    const data = record.data ?? {};
    const imageValue = typeof data.image === "string" ? data.image : fallback?.image;
    const image = imageValue && ((imageValue.startsWith("/") && !imageValue.startsWith("//")) || imageValue.startsWith("https://")) ? imageValue : "/images/hero/india-university-campus-poster-960.webp";
    return { slug: record.slug ?? "", name: record.title, short: String(data.short ?? fallback?.short ?? record.title), image, imageAlt: String(data.imageAlt ?? fallback?.imageAlt ?? `Study options in ${record.title}`) };
  }).filter((item) => item.slug);
  const featuredUniversityRecords = (cmsUniversities ?? []).filter((record) => record.data?.featured === true).slice(0, 6);
  const latestPosts = (cmsPosts ?? []).flatMap((record) => {
    const data = record.data ?? {};
    const date = typeof data.date === "string" ? data.date : "";
    const timestamp = Date.parse(date);
    const slug = record.slug ?? "";
    if (!slug || !record.title.trim() || !Number.isFinite(timestamp) || timestamp > Date.now()) return [];
    return [{ title: record.title, slug, category: typeof data.category === "string" ? data.category : "", excerpt: typeof data.excerpt === "string" ? data.excerpt : "", timestamp }];
  }).sort((a, b) => b.timestamp - a.timestamp).slice(0, 3);
  const recentPostCutoff = Date.now() - 180 * 24 * 60 * 60 * 1000;
  const recentPosts = latestPosts.filter((post) => post.timestamp >= recentPostCutoff);
  const showLatestInsights = recentPosts.length >= 2;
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
  const prioritySlugs = ["new-zealand", "usa"];
  const priorityCountries = homepageCountries.filter((country) => prioritySlugs.includes(country.slug)).sort((a, b) => prioritySlugs.indexOf(a.slug) - prioritySlugs.indexOf(b.slug));
  const otherCountries = homepageCountries.filter((country) => !prioritySlugs.includes(country.slug));
  const destinationSummaries = section("destinations").summaries as Record<string, string>;
  const intro = section("introduction");
  const servicesSection = section("services");
  const storedServicesDesign = servicesSection.design && typeof servicesSection.design === "object" && !Array.isArray(servicesSection.design) ? servicesSection.design as Record<string, unknown> : {};
  const serviceDesignNumber = (key: string, choices: number[], fallback: number) => choices.includes(Number(storedServicesDesign[key])) ? Number(storedServicesDesign[key]) : fallback;
  const serviceTitleSize = storedServicesDesign.titleSize === "responsive" || [18, 20, 22, 24].includes(Number(storedServicesDesign.titleSize)) ? storedServicesDesign.titleSize : "responsive";
  const homeServicesStyle = {
    "--home-services-max-width": `${serviceDesignNumber("maxWidth", [1160, 1280, 1450, 1600], 1450)}px`,
    "--home-services-columns": serviceDesignNumber("columns", [2, 3, 4], 3),
    "--home-services-gap": `${serviceDesignNumber("gap", [16, 22, 26, 32, 40], 32)}px`,
    "--home-service-radius": `${serviceDesignNumber("radius", [0, 8, 14, 20], 0)}px`,
    "--home-service-image-aspect": serviceDesignNumber("imageAspect", [1.4, 1.62, 1.7, 1.8], 1.7),
    "--home-service-title-size": serviceTitleSize === "responsive" ? "clamp(20px,1.6vw,24px)" : `${serviceTitleSize}px`,
    "--home-service-body-size": `${serviceDesignNumber("bodySize", [12, 13, 14, 15, 16], 15)}px`,
  } as CSSProperties;
  const destinationSection = section("destinations");
  const universitySection = section("universities");
  const rawUniversityHeading = contentText(universitySection, "heading", "Featured universities");
  const universityHeading = rawUniversityHeading === "Discover your academic possibilities." ? "Featured universities to begin your research." : rawUniversityHeading;
  const rawUniversityEyebrow = contentText(universitySection, "eyebrow", "Featured universities");
  const universityEyebrow = rawUniversityEyebrow === "University directory" ? "Featured universities" : rawUniversityEyebrow;
  const testimonialSection = section("testimonials");
  const whySection = section("whyDesire");
  const processSection = section("process");
  const parentSection = section("parents");
  const journalSection = section("journal");
  const officeSection = section("offices");
  const globalMapSection = section("globalDestinations");
  const defaultHomepageOrder = homepageDisplayOrder;
  const storedHomepageOrder = Array.isArray(homepage?.data.sectionOrder) ? homepage.data.sectionOrder.filter((key): key is string => typeof key === "string" && defaultHomepageOrder.includes(key)) : [];
  const homepageOrder = [...storedHomepageOrder, ...defaultHomepageOrder].filter((key, index, list) => list.indexOf(key) === index);
  const sectionPosition = (key: string) => homepageOrder.indexOf(key);
  const guidanceVisible = shown(intro) || shown(whySection) || shown(parentSection);
  const guidanceParagraph = shown(intro) ? strings(intro.paragraphs, [contentText(whySection, "description", "")])[0] ?? contentText(whySection, "description", "") : contentText(whySection, "description", "");
  const guidanceHeading = shown(intro) ? contentText(intro, "heading", "Guidance for your next decision.") : contentText(whySection, "heading", "Guidance for your next decision.");
  const guidanceEyebrow = shown(whySection) ? contentText(whySection, "eyebrow", "Guidance") : contentText(intro, "eyebrow", "Guidance");
  const homeSchema = { "@context": "https://schema.org", "@type": "WebSite", name: site.shortName, url: site.domain, potentialAction: { "@type": "SearchAction", target: `${site.domain}/universities?q={search_term_string}`, "query-input": "required name=search_term_string" } };
  return <>
    <JsonLd data={homeSchema} />
    <main className="home-section-flow">
    {shown(hero) && <section className="hero home-hero" style={{ order: sectionPosition("hero") }}>
      <HeroVideoBackground playWhenVisible clips={heroVideos} poster={contentMedia(hero, "videoPoster", "/images/hero/india-university-campus-poster-960.webp")} />
      <div className="shell hero-inner"><div className="hero-grid"><div className="hero-copy">
        <span className="eyebrow"><i />{heroLabel}</span>
        <h1 className="hero-title"><span className="hero-title-line">{heroLineOne}</span><span className="hero-title-line">{heroLineTwo} <span className="hero-title-accent">{heroAccent}</span></span></h1>
        <p>{heroDescription}</p>
        <div className="hero-actions"><Link className="button button-primary" href={primaryUrl}>{primaryCta} <ArrowUpRight size={17} /></Link><Link className="button button-outline" href={secondaryUrl}>{secondaryCta} <ArrowUpRight size={17} /></Link></div>
      </div><div className="hero-visual"><span className="hero-index"><i />{contentText(hero, "visualLabel", "A CLEAR NEXT STEP")}</span></div></div></div>
    </section>}

    {guidanceVisible && <section className="section section-paper" style={{ order: sectionPosition("introduction") }}><div className={`shell intro-grid home-guidance-grid${shown(intro) ? "" : " without-image"}`}>
      {shown(intro) && <Reveal className="intro-image"><Picture photo={contentMedia(intro, "image", "/images/about/advising-session.webp")} alt={contentText(intro, "imageAlt", "")} width={900} /><span className="image-caption">{contentText(intro, "imageCaption", "")}</span></Reveal>}
      <Reveal className="intro-copy" delay={.08}><span className="eyebrow"><i />{guidanceEyebrow}</span><h2>{guidanceHeading}</h2>
        <p>{guidanceParagraph}</p>
        {shown(whySection) && <div className="home-why-list">{strings(whySection.points, []).map((point) => <span key={point}>{point}</span>)}</div>}
        <div className="home-guidance-links"><Link href={contentLink(intro, "linkUrl", contentLink(whySection, "linkUrl", "/about"))} className="text-link">{contentText(intro, "linkLabel", contentText(whySection, "linkLabel", "About Desire"))} <ArrowRight size={16} /></Link>{shown(parentSection) && <Link href={contentLink(parentSection, "linkUrl", "/parents")} className="text-link">{contentText(parentSection, "linkLabel", "Guidance for families")} <ArrowRight size={16} /></Link>}</div>
      </Reveal>
    </div></section>}

    {shown(servicesSection) && <section className={`section shell home-services-section${storedServicesDesign.surface === "soft" ? " is-soft" : ""}`} style={{ ...homeServicesStyle, order: sectionPosition("services") }}>
      <SectionHeading eyebrow={contentText(servicesSection, "eyebrow", "Services")} title={richHeading(contentText(servicesSection, "heading", ""), "study plan.")} copy={contentText(servicesSection, "description", "")} action={<Link href={contentLink(servicesSection, "linkUrl", "/services")} className="text-link">{contentText(servicesSection, "linkLabel", "")} <ArrowRight size={16} /></Link>} />
      <div className="home-service-grid">{homepageServices.map((service, i) => <Reveal key={service.slug} delay={i * .035}><Link className="home-service-card" href={`/services/${service.slug}`}><div className="home-service-image"><Picture photo={service.image} alt={service.imageAlt} width={650} /><span className="home-service-number">{String(i + 1).padStart(2, "0")}</span><span className="home-service-arrow"><ArrowUpRight size={17} /></span></div><div className="home-service-copy"><span className="service-eyebrow">{service.eyebrow}</span><h3>{service.name}</h3><p>{service.intro.split(". ")[0]}.</p></div></Link></Reveal>)}</div>
      {shown(processSection) && <div className="home-process-inline"><div className="home-process-inline-heading"><div><span className="eyebrow"><i />{contentText(processSection, "eyebrow", "How we work")}</span><h3>{contentText(processSection, "heading", "A clear process")}</h3></div><Link href={contentLink(processSection, "linkUrl", "/services")} className="text-link">{contentText(processSection, "linkLabel", "How we can help")} <ArrowRight size={16} /></Link></div><div className="process-grid">{strings(processSection.steps, []).map((step, index) => <div className="process-step" key={`${step}-${index}`}><b>{String(index + 1).padStart(2, "0")}</b><span>{step}</span></div>)}</div></div>}
    </section>}

    {shown(destinationSection) && <section className="section section-paper" style={{ order: sectionPosition("destinations") }}><div className="shell">
      <SectionHeading eyebrow={contentText(destinationSection, "eyebrow", "")} title={contentText(destinationSection, "heading", "")} copy={contentText(destinationSection, "description", "")} action={<Link href={contentLink(destinationSection, "linkUrl", "/study-abroad")} className="text-link">{contentText(destinationSection, "linkLabel", "")} <ArrowRight size={16} /></Link>} />
      <div className="home-destination-grid">{priorityCountries.map((country, i) => <Reveal key={country.slug} delay={i * .05}><Link className="home-destination-card" href={`/study-abroad/${country.slug}`}><Picture photo={country.image} alt={country.imageAlt} width={950} /><span className="home-destination-content"><span className="home-destination-label">{contentText(destinationSection, "cardEyebrow", "Key destination")}</span><h3>{country.name}</h3><p>{destinationSummaries[country.slug] ?? ""}</p><span className="home-destination-cta">{contentText(destinationSection, "cardLinkLabel", "Explore study options")} <ArrowUpRight size={16} /></span></span></Link></Reveal>)}</div>
      <div className="other-destinations"><span>{contentText(destinationSection, "otherLabel", "")}</span><div>{otherCountries.map((country) => <Link href={`/study-abroad/${country.slug}`} key={country.slug}>{country.name}<ArrowUpRight size={13} /></Link>)}</div></div><p className="home-destination-note">{contentText(destinationSection, "note", "")}</p>
    </div></section>}

    {shown(universitySection) && <section className="section" style={{ order: sectionPosition("universities") }}><div className="shell"><SectionHeading eyebrow={universityEyebrow} title={universityHeading} copy={contentText(universitySection, "description", "Explore published universities from the Desire directory.")} action={<Link href={contentLink(universitySection, "linkUrl", "/universities")} className="text-link">{contentText(universitySection, "linkLabel", "Browse directory")} <ArrowRight size={16} /></Link>} />
      {featuredUniversityRecords.length > 0 && <div className="home-featured-university-grid" data-count={featuredUniversityRecords.length}>{featuredUniversityRecords.map((record, index) => {
        const data = record.data ?? {};
        const country = String(data.countryName ?? data.country ?? "");
        const recordSlug = record.slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(record.slug) ? record.slug : slugify(record.title);
        return <Reveal key={record.id} delay={index * .035}><Link className="home-featured-university" href={`/universities/${recordSlug}`}><span className="eyebrow"><i />{country || "University"}</span><h3>{record.title}</h3><span className="home-featured-university-link">View institution <ArrowUpRight size={16} /></span></Link></Reveal>;
      })}</div>}
    </div></section>}

    {shown(testimonialSection) && <section className="section story-section" style={{ order: sectionPosition("testimonials") }}><div className="shell story-layout"><div className="story-heading"><span className="eyebrow"><i />{contentText(testimonialSection, "eyebrow", "")}</span><h2>{contentText(testimonialSection, "heading", "")}</h2><p>{contentText(testimonialSection, "description", "")}</p><Link href={contentLink(testimonialSection, "linkUrl", "/about#student-stories")} className="text-link">{contentText(testimonialSection, "linkLabel", "")} <ArrowRight size={16} /></Link></div><Testimonials items={testimonialItems} /></div></section>}


    {shown(journalSection) && showLatestInsights && <section className="section section-paper" style={{ order: sectionPosition("journal") }}><div className="shell"><SectionHeading eyebrow={contentText(journalSection, "eyebrow", "Latest insights")} title={contentText(journalSection, "heading", "Latest insights")} copy={contentText(journalSection, "description", "")} action={<Link href={contentLink(journalSection, "linkUrl", "/blog")} className="text-link">{contentText(journalSection, "linkLabel", "Visit the journal")} <ArrowRight size={16} /></Link>} /><div className="home-latest-insights">{recentPosts.map((post) => <article className="home-insight-card" key={post.slug}><div className="journal-meta">{post.category}<i />{new Date(post.timestamp).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}</div><h3><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3>{post.excerpt && <p>{post.excerpt}</p>}<Link href={`/blog/${post.slug}`} className="text-link">Read insight <ArrowUpRight size={15} /></Link></article>)}</div></div></section>}

    {shown(officeSection) && <div className="home-section-order" style={{ order: sectionPosition("offices") }}><OfficeLocations branches={officeBranches} content={{ eyebrow: contentText(officeSection, "eyebrow", "Visit Desire"), headingLead: contentText(officeSection, "headingLead", "Our Kathmandu"), headingAccent: contentText(officeSection, "headingAccent", "head office."), description: contentText(officeSection, "description", ""), officeEyebrow: contentText(officeSection, "officeEyebrow", "HEAD OFFICE"), officeName: contentText(officeSection, "officeName", "Kathmandu Office"), directionsLabel: contentText(officeSection, "directionsLabel", "Get Directions"), directionsUrl: contentLink(officeSection, "directionsUrl", "https://maps.app.goo.gl/cZUoShkdEvpEDvaw6"), mapNote: contentText(officeSection, "mapNote", ""), address: siteInfo.address, phone: siteInfo.phone, internationalPhone: siteInfo.internationalPhone, email: siteInfo.email }} /></div>}

    {shown(globalMapSection) && <div className="home-section-order" style={{ order: sectionPosition("globalDestinations") }}><GlobalDestinations content={{ eyebrow: contentText(globalMapSection, "eyebrow", ""), headingLine1: contentText(globalMapSection, "headingLine1", ""), headingLine2: contentText(globalMapSection, "headingLine2", ""), descriptionPrefix: contentText(globalMapSection, "descriptionPrefix", ""), primaryLabel: contentText(globalMapSection, "primaryLabel", ""), primaryUrl: contentLink(globalMapSection, "primaryUrl", "/contact"), secondaryLabel: contentText(globalMapSection, "secondaryLabel", ""), address: contentText(globalMapSection, "address", ""), phoneOne: contentText(globalMapSection, "phoneOne", ""), phoneOneInternational: contentText(globalMapSection, "phoneOneInternational", ""), phoneTwo: contentText(globalMapSection, "phoneTwo", ""), phoneTwoInternational: contentText(globalMapSection, "phoneTwoInternational", ""), originLabel: contentText(globalMapSection, "originLabel", ""), mapFooterLabel: contentText(globalMapSection, "mapFooterLabel", ""), signature: contentText(globalMapSection, "signature", "") }} /></div>}
    </main>
  </>;
}
