import Breadcrumb from "@/components/Breadcrumb";
import CmsPageSectionFlow from "@/components/CmsPageSectionFlow";
import { pageMetadata } from "@/lib/metadata";
import { getPublishedRecord, getPublishedRecords } from "@/lib/cms/public";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export const metadata = pageMetadata("Image Credits and Sources", "Photograph authors, source pages and licenses for images used on Desire Educational Consultancy’s website.", "/image-credits");

const credits = [
  { title: "New York City skyline", author: "Davidswiki", file: "public/images/destinations/usa/new-york-city-skyline-*.webp", source: "https://commons.wikimedia.org/wiki/File:New_York_City,_Skyline.jpg", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/", use: "USA destination page" },
  { title: "Corpus Christi College Library, Oxford", author: "Jorge Royan", file: "public/images/destinations/uk/oxford-corpus-christi-*.webp", source: "https://commons.wikimedia.org/wiki/File:Oxford_-_Corpus_Christi_College_-_0050.jpg", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/", use: "UK destination page and homepage destination card" },
  { title: "Sunset over the University of Queensland's St Lucia campus", author: "BobTanGo", file: "public/images/destinations/australia/uq-st-lucia-sunset-*.webp", source: "https://commons.wikimedia.org/wiki/File:Sunset_over_the_University_of_Queensland%27s_St_Lucia_Campus.jpg", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/", use: "Australia destination page" },
  { title: "Trinity College Dublin campus", author: "Yair Haklai", file: "public/images/destinations/ireland/trinity-college-dublin-*.webp", source: "https://commons.wikimedia.org/wiki/File:Trinity_College_Dublin,_campus.jpg", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/", use: "Ireland destination page" },
  { title: "University College, University of Toronto", author: "Nat", file: "public/images/destinations/canada/university-of-toronto-*.webp", source: "https://commons.wikimedia.org/wiki/File:University_College,_University_of_Toronto.jpg", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/", use: "Canada destination page" },
  { title: "University of Auckland Clock Tower 2024", author: "Kattekwaad101", file: "public/images/destinations/new-zealand/auckland-clock-tower-*.webp", source: "https://commons.wikimedia.org/wiki/File:University_of_Auckland_Clock_Tower_2024.jpg", license: "CC0 1.0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", use: "New Zealand destination page" },
  { title: "Students studying in Nepal university library", author: "MBA Classroom", file: "public/images/about/tribhuvan-library-*.webp", source: "https://www.pexels.com/photo/students-studying-in-nepal-university-library-33845767/", license: "Pexels License", licenseUrl: "https://www.pexels.com/license/", use: "About page" },
  { title: "Laptop picture with notepad", author: "Eric Bailey", file: "public/images/services/laptop-with-notepad-*.webp", source: "https://commons.wikimedia.org/wiki/File:Laptop_picture_with_notepad.jpg", license: "CC0 1.0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", use: "Services overview" },
  { title: "Analyzing Financial Data", author: "Dave Dugdale", file: "public/images/services/financial-data-*.webp", source: "https://commons.wikimedia.org/wiki/File:Analyzing_Financial_Data_(5099605109).jpg", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/", use: "Education loan detail and homepage service card" },
  { title: "Stethoscope at General Hospital", author: "Bamjos", file: "public/images/services/stethoscope-*.webp", source: "https://commons.wikimedia.org/wiki/File:Stethoscope_at_General_hospital.jpg", license: "CC0 1.0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", use: "Australian OSHC detail and homepage service card" },
  { title: "College students discussing study material in a library", author: "MBA Classroom", file: "public/images/about/advising-session-*.webp", source: "https://www.pexels.com/photo/college-students-discussing-study-material-in-library-33845771/", license: "Pexels License", licenseUrl: "https://www.pexels.com/license/", use: "Homepage about section and default social previews" },
  { title: "Engaged university students in seminar discussion", author: "MBA Classroom", file: "public/images/services/admission-counselling-*.webp", source: "https://www.pexels.com/photo/engaged-university-students-in-seminar-discussion-34947131/", license: "Pexels License", licenseUrl: "https://www.pexels.com/license/", use: "Admission counselling service and homepage service card" },
  { title: "Engaged students in a seminar setting", author: "MBA Classroom", file: "public/images/services/test-preparation-*.webp", source: "https://www.pexels.com/photo/engaged-students-in-a-seminar-setting-34947115/", license: "Pexels License", licenseUrl: "https://www.pexels.com/license/", use: "Test preparation service and homepage service card" },
  { title: "Student researching with a laptop", author: "Tima Miroshnichenko", file: "public/images/services/scholarship-guidance-*.webp", source: "https://images.pexels.com/photos/6549856/pexels-photo-6549856.jpeg", license: "Pexels License", licenseUrl: "https://www.pexels.com/license/", use: "Scholarship guidance service and homepage service card" },
  { title: "Young student holding management textbook in library", author: "MBA Classroom", file: "public/images/services/application-assistance-*.webp", source: "https://www.pexels.com/photo/young-student-holding-management-textbook-in-library-33887551/", license: "Pexels License", licenseUrl: "https://www.pexels.com/license/", use: "Application assistance service and homepage service card" },
  { title: "Students walking on a university campus", author: "Miguel Andres Parra", file: "public/images/blog/study-destination-*.webp", source: "https://images.pexels.com/photos/17893014/pexels-photo-17893014.jpeg", license: "Pexels License", licenseUrl: "https://www.pexels.com/license/", use: "Study destination article" },
  { title: "Passport and travel documents on a laptop", author: "RDNE Stock project", file: "public/images/blog/document-checklist-*.webp", source: "https://images.pexels.com/photos/7310015/pexels-photo-7310015.jpeg", license: "Pexels License", licenseUrl: "https://www.pexels.com/license/", use: "Application checklist article" },
  { title: "Engaged students attending a seminar discussion", author: "MBA Classroom", file: "public/images/blog/english-test-preparation-*.webp", source: "https://www.pexels.com/photo/engaged-students-attending-a-seminar-discussion-34947114/", license: "Pexels License", licenseUrl: "https://www.pexels.com/license/", use: "English test comparison article" },
  { title: "Female student reading a business book in a library", author: "MBA Classroom", file: "public/images/blog/scholarship-search-*.webp", source: "https://www.pexels.com/photo/female-student-reading-business-book-in-library-33904722/", license: "Pexels License", licenseUrl: "https://www.pexels.com/license/", use: "Scholarship search article" },
  { title: "Student writing notes in a notebook", author: "Polina Tankilevitch", file: "public/images/blog/personal-statement-*.webp", source: "https://images.pexels.com/photos/6929275/pexels-photo-6929275.jpeg", license: "Pexels License", licenseUrl: "https://www.pexels.com/license/", use: "Personal statement article" },
  { title: "Passport and travel essentials", author: "Dave Garcia", file: "public/images/blog/student-visa-preparation-*.webp", source: "https://images.pexels.com/photos/32642491/pexels-photo-32642491.jpeg", license: "Pexels License", licenseUrl: "https://www.pexels.com/license/", use: "Student visa preparation article" },
  { title: "University student at academic seminar", author: "MBA Classroom", file: "public/images/blog/university-research-*.webp", source: "https://www.pexels.com/photo/university-student-at-academic-seminar-34947132/", license: "Pexels License", licenseUrl: "https://www.pexels.com/license/", use: "University information articles" },
  { title: "A professor talking to her student", author: "Antoni Shkraba", file: "public/images/blog/first-counselling-*.webp", source: "https://www.pexels.com/photo/a-professor-talking-to-her-student-5306437/", license: "Pexels License", licenseUrl: "https://www.pexels.com/license/", use: "First counselling conversation article" },
];

const videoCredits = [
  { title: "Vibrant university campus life in India", author: "Samar L.", file: "public/assets/hero-video/india-university-campus.mp4 and public/images/hero/india-university-campus-poster-{480,960,1600}.webp", source: "https://www.pexels.com/video/vibrant-university-campus-life-in-india-36879537/" },
  { title: "People throwing graduation cap", author: "Pavel Danilyuk", file: "public/assets/hero-video/graduation-cap-toss.mp4", source: "https://www.pexels.com/video/people-throwing-graduation-cap-7945769/" },
  { title: "Group of college students walking at the campus", author: "RDNE Stock project", file: "public/assets/hero-video/students-campus-life.mp4", source: "https://www.pexels.com/video/group-of-college-students-walking-at-the-campus-7683333/" },
  { title: "Group of people studying in the library", author: "Yan Krukau", file: "public/assets/hero-video/students-library.mp4", source: "https://www.pexels.com/video/group-of-people-studying-in-the-library-8199398/" },
  { title: "People working together while doing research", author: "Mikhail Nilov", file: "public/assets/hero-video/study-together.mp4", source: "https://www.pexels.com/video/footage-of-people-working-together-while-doing-a-research-9198355/" },
  { title: "College students in class", author: "Yan Krukau", file: "public/assets/hero-video/university-classroom.mp4", source: "https://www.pexels.com/video/college-students-in-class-8196805/" },
];

export default async function ImageCreditsPage() {
  const [cmsCredits, pageRecord] = await Promise.all([getPublishedRecords("imageCredits"), getPublishedRecord("pages", "image-credits")]);
  const sections = mergeRoutePageSections("image-credits", pageRecord?.data?.sections);
  const resolvedCredits = cmsCredits === null ? [
    ...credits.map((item) => ({ ...item, isVideo: false })),
    ...videoCredits.map((item) => ({ ...item, license: "Pexels License", licenseUrl: "https://www.pexels.com/license/", use: "Hero video background", isVideo: true })),
  ] : cmsCredits.map((record) => {
    const data = record.data ?? {};
    const asset = String(data.asset ?? "");
    const urls = Array.isArray(data.assets) ? data.assets.filter((item): item is string => typeof item === "string") : [];
    const safeUrl = (value: unknown) => {
      if (typeof value !== "string") return "";
      try { const url = new URL(value); return url.protocol === "https:" ? url.toString() : ""; } catch { return ""; }
    };
    return {
      title: record.title,
      author: String(data.creator ?? "Unknown creator"),
      file: urls.length ? urls.join(", ") : asset,
      source: safeUrl(data.sourceUrl),
      license: String(data.license ?? "License not recorded"),
      licenseUrl: safeUrl(data.licenseUrl),
      use: Array.isArray(data.usage) ? data.usage.filter((item): item is string => typeof item === "string").join(", ") : "Website media",
      isVideo: asset.includes("/hero-video/") || asset.toLowerCase().endsWith(".mp4"),
    };
  });
  const photoCredits = resolvedCredits.filter((item) => !item.isVideo);
  const videoItems = resolvedCredits.filter((item) => item.isVideo);
  const text = (section: Record<string, unknown>, key: string, fallback: string) => typeof section[key] === "string" ? section[key] as string : fallback;
  return <CmsPageSectionFlow sectionKeys={Object.keys(sections).filter((key) => sections[key]?.visible !== false)} order={pageRecord?.data.sectionOrder}>
    {sections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Image credits" }]} /><span className="eyebrow"><i />{text(sections.hero, "eyebrow", "Image sources")}</span><h1>{text(sections.hero, "heading", "Good work deserves good credit.")}</h1><p>{text(sections.hero, "description", "Review the image and video sources used across the existing Desire website.")}</p></div><div className="page-hero-aside"><p>{text(sections.hero, "aside", "Files are delivered as responsive WebP derivatives.")}</p></div></div></section>}
    {sections.credits.visible !== false && <section className="section shell"><h2>{text(sections.credits, "heading", "Image sources")}</h2><p>{text(sections.credits, "description", "Photograph sources, creators and licenses.")}</p><div className="country-section-grid">{photoCredits.map((credit) => <article className="country-info-block" key={credit.file}><span className="eyebrow"><i />{credit.license}</span><h3>{credit.title}</h3><p>Creator: {credit.source ? <a href={credit.source} target="_blank" rel="noreferrer">{credit.author}</a> : credit.author}</p><p>Website files: <code>{credit.file}</code></p><p>Used for: {credit.use}</p><p>{credit.source && <a className="text-link" href={credit.source} target="_blank" rel="noreferrer">Original source</a>} · {credit.licenseUrl && <a className="text-link" href={credit.licenseUrl} target="_blank" rel="noreferrer">License details</a>}</p></article>)}</div><p className="review-note">{text(sections.credits, "reviewNote", "Image sources and license details are listed with each item.")}</p></section>}
    {sections.videos.visible !== false && <section className="section section-paper"><div className="shell"><h2>{text(sections.videos, "heading", "Video sources")}</h2><p>{text(sections.videos, "description", "Video clips and their source information.")}</p><div className="country-section-grid">{videoItems.map((clip) => <article className="country-info-block" key={clip.file}><span className="eyebrow"><i />{clip.license}</span><h3>{clip.title}</h3><p>Creator: {clip.source ? <a href={clip.source} target="_blank" rel="noreferrer">{clip.author}</a> : clip.author}</p><p>Website file: <code>{clip.file}</code></p><p>{clip.source && <a className="text-link" href={clip.source} target="_blank" rel="noreferrer">Original video</a>} | {clip.licenseUrl && <a className="text-link" href={clip.licenseUrl} target="_blank" rel="noreferrer">License details</a>}</p></article>)}</div></div></section>}
  </CmsPageSectionFlow>;
}
