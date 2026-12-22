import Breadcrumb from "@/components/Breadcrumb";
import CmsPageSectionFlow from "@/components/CmsPageSectionFlow";
import BlogDirectory from "@/components/BlogDirectory";
import CTASection from "@/components/CTASection";
import { pageMetadata } from "@/lib/metadata";
import { posts } from "@/lib/content";
import { getPublishedRecord, getPublishedRecords } from "@/lib/cms/public";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export const metadata = pageMetadata("Study Abroad Journal", "Helpful articles on study destinations, student visas, IELTS and PTE, scholarships, university research and overseas admissions for students in Nepal.", "/blog");

export default async function BlogPage() {
  const [cmsPosts, cmsCategories, pageRecord] = await Promise.all([getPublishedRecords("blogPosts"), getPublishedRecords("blogCategories"), getPublishedRecord("pages", "blog")]);
  const sections = mergeRoutePageSections("blog", pageRecord?.data?.sections);
  const articles = cmsPosts === null ? posts : cmsPosts.map((record) => ({ ...(record.data as typeof posts[number]), title: record.title, slug: record.slug ?? "", archived: false }));
  const categoryNames = cmsCategories === null ? undefined : cmsCategories.map((record) => String(record.data?.category ?? record.title));
  return <CmsPageSectionFlow sectionKeys={Object.keys(sections).filter((key) => sections[key]?.visible !== false)} order={pageRecord?.data.sectionOrder}>
    {sections.hero.visible !== false && <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Journal" }]} /><span className="eyebrow"><i />{String(sections.hero.eyebrow)}</span><h1>{String(sections.hero.heading)}</h1><p>{String(sections.hero.description)}</p></div><div className="page-hero-aside"><p>{String(sections.hero.aside)}</p></div></div></section>}
    {sections.directory.visible !== false && <section className="section shell"><BlogDirectory articles={articles} categoryNames={categoryNames} copy={sections.directory} /></section>}
    {sections.callToAction.visible !== false && <CTASection title={String(sections.callToAction.title)} copy={String(sections.callToAction.copy)} button={String(sections.callToAction.button)} href={String(sections.callToAction.href)} />}
  </CmsPageSectionFlow>;
}
