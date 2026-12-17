export type CmsCollection = {
  key: string;
  label: string;
  group: string;
  description: string;
  path: string;
};

export const cmsCollections: CmsCollection[] = [
  { key: "homepage", label: "Homepage", group: "Content", description: "Homepage sections, hero media, calls to action, and visibility.", path: "/" },
  { key: "pages", label: "Pages", group: "Content", description: "Editable content records for the existing public routes.", path: "" },
  { key: "destinations", label: "Destinations", group: "Content", description: "Country profiles, study guidance, official sources, and FAQs.", path: "/study-abroad" },
  { key: "services", label: "Services", group: "Content", description: "Service descriptions, images, FAQs, and ordering.", path: "/services" },
  { key: "about", label: "About Us", group: "Content", description: "Company introduction, mission, vision, and highlights.", path: "/about" },
  { key: "team", label: "Team", group: "Content", description: "Team members and their public profile details.", path: "/about/team-office" },
  { key: "branches", label: "Branches", group: "Content", description: "Office locations and contact information.", path: "/about/team-office" },
  { key: "testimonials", label: "Testimonials", group: "Content", description: "Published student stories and testimonial ordering.", path: "/success-stories" },
  { key: "universities", label: "Universities", group: "Academics", description: "Institution listings, official sources, and partnership status.", path: "/universities" },
  { key: "courses", label: "Courses", group: "Academics", description: "Programme listings with dated official source URLs.", path: "/courses" },
  { key: "scholarships", label: "Scholarships", group: "Academics", description: "Awards, eligibility, deadlines, and source checks.", path: "/scholarships" },
  { key: "financialGuides", label: "Financial Planning", group: "Resources", description: "Calculator guidance, financial readiness, and document guides.", path: "/plan-your-finances" },
  { key: "studentSupport", label: "Student Support", group: "Resources", description: "Pre-departure, arrival, and after-arrival guidance.", path: "/student-support" },
  { key: "parentGuides", label: "Parent Information", group: "Resources", description: "Family guidance, costs, sponsorship, safety, and FAQs.", path: "/parents" },
  { key: "interviewQuestions", label: "Interview Preparation", group: "Resources", description: "Interview questions, sample answers, and guidance notes.", path: "/interview-preparation" },
  { key: "faqs", label: "FAQs", group: "Resources", description: "Searchable questions associated with destinations and services.", path: "/faqs" },
  { key: "blogPosts", label: "Journal / Blog", group: "Resources", description: "Articles, categories, publication status, and SEO fields.", path: "/blog" },
  { key: "blogCategories", label: "Blog Categories", group: "Resources", description: "Journal categories and display order.", path: "/blog" },
  { key: "appointments", label: "Appointment requests", group: "Communication", description: "Private appointment requests submitted through the website.", path: "/appointments" },
  { key: "enquiries", label: "Enquiries", group: "Communication", description: "Stored student enquiries, assignment, and status.", path: "/contact" },
  { key: "contact", label: "Contact", group: "Communication", description: "Contact page details, form labels, and consent copy.", path: "/contact" },
  { key: "imageCredits", label: "Image Credits", group: "Media", description: "Asset creator, original source, and license records.", path: "/image-credits" },
  { key: "navigation", label: "Navigation", group: "Website", description: "Main and footer navigation labels, links, and ordering.", path: "" },
  { key: "siteSettings", label: "Global Settings", group: "Website", description: "Company contact details, social links, and default SEO.", path: "" },
  { key: "privacyPolicy", label: "Privacy Policy", group: "Website", description: "Published privacy policy sections and review date.", path: "/privacy-policy" },
  { key: "seoSettings", label: "SEO Settings", group: "Website", description: "Default titles, descriptions, canonical, and robots settings.", path: "" },
];

export const collectionByKey = Object.fromEntries(cmsCollections.map((item) => [item.key, item])) as Record<string, CmsCollection>;

export function tableForCollection(key: string) {
  if (!collectionByKey[key]) return null;
  return `cms_${key}`;
}

export const mediaCategories = [
  "Homepage", "About", "Team", "Destinations", "Services", "Universities", "Courses", "Scholarships",
  "Student Stories", "Blog", "Financial Planning", "Student Support", "Parent Information", "Hero Videos", "Logos and Branding", "Other",
];

