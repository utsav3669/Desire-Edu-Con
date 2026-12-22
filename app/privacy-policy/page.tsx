import Breadcrumb from "@/components/Breadcrumb";
import CmsPageSectionFlow from "@/components/CmsPageSectionFlow";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/content";
import { getPublishedRecord } from "@/lib/cms/public";
import { privacyPolicyPage } from "@/lib/cms/default-page-content";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export const metadata = pageMetadata("Privacy Policy", "How Desire Educational Consultancy handles information submitted through its enquiry and appointment forms and its browser-based planning tools.", "/privacy-policy");

export default async function PrivacyPolicyPage() {
  const [record, pageRecord] = await Promise.all([getPublishedRecord("privacyPolicy", privacyPolicyPage.slug), getPublishedRecord("pages", "privacy-policy")]);
  const sections = mergeRoutePageSections("privacy-policy", pageRecord?.data?.sections);
  const content = { ...privacyPolicyPage, ...(record?.data as Partial<typeof privacyPolicyPage> | undefined) };
  const policySections = Array.isArray(content.sections) ? content.sections.filter((item): item is { heading: string; body: string } => Boolean(item && typeof item.heading === "string" && typeof item.body === "string")) : privacyPolicyPage.sections;
  return <CmsPageSectionFlow sectionKeys={Object.keys(sections).filter((key) => sections[key]?.visible !== false)} order={pageRecord?.data.sectionOrder}>
    {sections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Privacy policy" }]} /><span className="eyebrow"><i />{String(sections.hero.eyebrow)}</span><h1>{String(sections.hero.heading)}</h1><p>{content.heroIntro}</p></div><div className="page-hero-aside"><p>{String(sections.hero.updatedLabel)} {content.lastUpdated}</p></div></div></section>}
    {sections.policy.visible !== false && <section className="section"><article className="narrow privacy-copy">
      {policySections.map((section) => <div key={section.heading}><h2>{section.heading}</h2><p>{section.body}</p>{section.heading === "Your choices and questions" && <p>You can also contact the team at <a href={`tel:${site.internationalPhone.replaceAll(" ", "")}`}>{site.phone}</a> or <a href={`mailto:${site.email}`}>{site.email}</a>.</p>}</div>)}
    </article></section>}
  </CmsPageSectionFlow>;
}
