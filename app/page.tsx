import Link from "next/link";
import { ArrowRight, ArrowUpRight, Search } from "lucide-react";
import Reveal from "@/components/Reveal";
import Picture from "@/components/Picture";
import HeroVideoBackground from "@/components/HeroVideoBackground";
import SectionHeading from "@/components/SectionHeading";
import Testimonials from "@/components/Testimonials";
import OfficeLocations from "@/components/OfficeLocations";
import GlobalDestinations from "@/components/GlobalDestinations";
import JsonLd from "@/components/JsonLd";
import { countries, institutions, posts, processSteps, services, site } from "@/lib/content";

export default function HomePage() {
  const selected = ["Southern Utah University", "University of New Mexico", "Youngstown State University", "University of Findlay", "Australian Catholic University", "University College Dublin", "York University", "University of Auckland", "BPP University"];
  const prioritySlugs = ["new-zealand", "usa"];
  const priorityCountries = countries.filter((country) => prioritySlugs.includes(country.slug)).sort((a, b) => prioritySlugs.indexOf(a.slug) - prioritySlugs.indexOf(b.slug));
  const otherCountries = countries.filter((country) => !prioritySlugs.includes(country.slug));
  const destinationSummaries: Record<string, string> = {
    "new-zealand": "English-language study options with a practical learning focus.",
    usa: "A wide choice of universities, colleges, majors and campus settings.",
  };
  const homeSchema = { "@context": "https://schema.org", "@type": "WebSite", name: site.shortName, url: site.domain, potentialAction: { "@type": "SearchAction", target: `${site.domain}/universities?q={search_term_string}`, "query-input": "required name=search_term_string" } };
  return <>
    <JsonLd data={homeSchema} />
    <section className="hero">
      <HeroVideoBackground />
      <div className="shell hero-inner">
        <div className="hero-grid">
          <div className="hero-copy">
            <span className="eyebrow"><i />New Zealand + USA · Kathmandu, Nepal</span>
            <h1>Your future has <span>no borders.</span></h1>
            <p>Enrich your dream university through Desire. Get personal guidance as you compare courses, universities and entry requirements in New Zealand and the USA.</p>
            <div className="hero-actions"><Link className="button button-primary" href="/study-abroad">Explore study destinations <ArrowUpRight size={17} /></Link><Link className="button button-outline" href="/contact">Get free counselling</Link></div>
            <div className="hero-proof"><span className="proof-stamp">’15</span><div className="proof-copy"><strong>Guiding students since 2015</strong><span>Thoughtful support from shortlist to departure</span></div></div>
          </div>
          <div className="hero-visual">
            <span className="hero-index">01 / A WORLD OF POSSIBILITY</span>
            <div className="hero-note"><span className="hero-note-mark">DE</span><div><strong>Guidance shaped around you.</strong><span>Begin with a conversation.</span></div></div>
          </div>
        </div>
        <div className="hero-bottom">
          <p>Clear information. A considered plan. Support at every turn.</p>
          <div className="trust-list">
            <div className="trust-item"><strong>Since 2015</strong><span>Kathmandu based</span></div>
            <div className="trust-item"><strong>New Zealand + USA</strong><span>Our main destinations</span></div>
            <div className="trust-item"><strong>6 destinations</strong><span>Other options to compare</span></div>
            <div className="trust-item"><strong>Personal guidance</strong><span>One profile at a time</span></div>
          </div>
        </div>
      </div>
    </section>

    <section className="section section-paper">
      <div className="shell intro-grid">
        <Reveal className="intro-image"><Picture photo="/images/about/advising-session.webp" alt="Two university students in Nepal reviewing study materials together in a library." width={900} /><span className="image-caption">A good decision starts with the right questions.</span></Reveal>
        <Reveal className="intro-copy" delay={.08}><span className="eyebrow"><i />A little about us</span><h2>Guidance that goes beyond admission.</h2><p>Desire Educational Consultancy helps students and families explore international study options with a personal, practical approach. Since 2015, the Kathmandu team has supported students through research, applications and the steps that follow.</p><p>Every student brings a different academic story and a different idea of what comes next. Our role is to make the options clearer, so you can make an informed choice.</p><div className="intro-facts"><span>Course and university research</span><span>Application guidance</span><span>Destination planning</span><span>Student-centred support</span></div><Link href="/about" className="text-link">Meet Desire <ArrowRight size={16} /></Link></Reveal>
      </div>
    </section>

    <section className="section shell">
      <SectionHeading eyebrow="Services" title={<>Support for each step of your <span className="blue-word">study plan.</span></>} copy="From the first shortlist to your application checklist, find the support that fits your next decision." action={<Link href="/services" className="text-link">View all services <ArrowRight size={16} /></Link>} />
      <div className="home-service-grid">{services.map((service, i) => <Reveal key={service.slug} delay={i * .035}><Link className="home-service-card" href={`/services/${service.slug}`}><div className="home-service-image"><Picture photo={service.image} alt={service.imageAlt} width={650} /><span className="home-service-number">0{i + 1}</span><span className="home-service-arrow"><ArrowUpRight size={17} /></span></div><div className="home-service-copy"><span className="service-eyebrow">{service.eyebrow}</span><h3>{service.name}</h3><p>{service.intro.split(". ")[0]}.</p></div></Link></Reveal>)}</div>
    </section>

    <section className="section section-paper">
      <div className="shell"><SectionHeading eyebrow="Our main destinations" title={<>New Zealand and the <span className="blue-word">United States.</span></>} copy="These are the destinations Desire focuses on most. Compare study options, then check each course’s requirements, costs and current visa guidance." action={<Link href="/study-abroad" className="text-link">See all destinations <ArrowRight size={16} /></Link>} />
        <div className="home-destination-grid">{priorityCountries.map((country, i) => <Reveal key={country.slug} delay={i * .05}><Link className="home-destination-card" href={`/study-abroad/${country.slug}`}><Picture photo={country.image} alt={country.imageAlt} width={950} /><span className="home-destination-content"><span className="home-destination-label">Key destination</span><h3>{country.name}</h3><p>{destinationSummaries[country.slug]}</p><span className="home-destination-cta">Explore study options <ArrowUpRight size={16} /></span></span></Link></Reveal>)}</div>
        <div className="other-destinations"><span>We also support</span><div>{otherCountries.map((country) => <Link href={`/study-abroad/${country.slug}`} key={country.slug}>{country.name}<ArrowUpRight size={13} /></Link>)}</div></div>
        <p className="home-destination-note">Entry requirements, tuition and visa conditions vary by course and institution. Confirm current details with the provider and official government guidance.</p>
      </div>
    </section>

    <section className="section shell">
      <SectionHeading eyebrow="University directory" title="Discover your academic possibilities." copy="Browse institutions featured on the current Desire website. Every listing is a starting point for your own research, not a claim of partnership." action={<Link href="/universities" className="text-link">Browse directory <ArrowRight size={16} /></Link>} />
      <div className="university-preview"><div><span className="eyebrow"><i />A first look</span><h3>Find a place to begin your research.</h3><p>Search by institution or destination, then visit each institution’s own admissions website to check its current courses and entry requirements.</p><form className="home-uni-search" action="/universities" method="get"><label className="sr-only" htmlFor="home-university-search">Search institutions</label><input id="home-university-search" name="q" type="search" placeholder="University or college name" /><label className="sr-only" htmlFor="home-university-country">Choose a destination</label><select id="home-university-country" name="country" defaultValue=""><option value="">All destinations</option>{countries.map((country) => <option key={country.short} value={country.short}>{country.short}</option>)}</select><button className="button button-outline" type="submit"><Search size={15} />Search directory <ArrowUpRight size={15} /></button></form></div><div><div className="uni-name-grid">{selected.map((name) => <span className="uni-name" key={name}><i>{name.split(" ").map((v) => v[0]).join("").slice(0,2)}</i>{name}</span>)}</div><p className="uni-disclaimer">Institution names are included because they appear in public Desire website listings. No recruitment or admission partnership is implied.</p></div></div>
    </section>

    <section className="section story-section"><div className="shell story-layout"><div className="story-heading"><span className="eyebrow"><i />Student voices</span><h2>Real journeys. Real achievements.</h2><p>Read a student’s own words and see where their education journey led.</p><Link href="/about#student-stories" className="text-link">More about Desire <ArrowRight size={16} /></Link></div><Testimonials /></div></section>

    <OfficeLocations />

    <section className="section shell"><SectionHeading eyebrow="A clear process" title="A steady way forward." copy="The right order helps make a complex application feel more manageable." /><div className="process-grid">{processSteps.map((step, i) => <div className="process-step" key={step}><b>0{i + 1}</b><span>{step}</span></div>)}</div><div style={{ marginTop: 28 }}><Link href="/services" className="text-link">How we can help <ArrowRight size={16} /></Link></div></section>

    <section className="section section-paper"><div className="shell"><SectionHeading eyebrow="The journal" title="Ideas for a more informed next step." copy="Practical notes on course research, applications and planning for study abroad." action={<Link href="/blog" className="text-link">Visit the journal <ArrowRight size={16} /></Link>} /><div className="journal-grid">{posts.slice(0,3).map((post) => <article className="journal-card" key={post.slug}><Link className="journal-image" href={`/blog/${post.slug}`}><Picture photo={post.image} alt="" width={700} /></Link><div className="journal-meta">{post.category}<i />{new Date(post.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}</div><h3><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3><p>{post.excerpt}</p><div className="journal-footer"><span>{post.minutes} min read</span><Link href={`/blog/${post.slug}`} aria-label={`Read ${post.title}`}><ArrowUpRight size={16} /></Link></div></article>)}</div></div></section>

    <GlobalDestinations />
  </>;
}
