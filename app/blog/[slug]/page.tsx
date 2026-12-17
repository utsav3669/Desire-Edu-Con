import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import Picture from "@/components/Picture";
import CTASection from "@/components/CTASection";
import JsonLd from "@/components/JsonLd";
import { posts, site } from "@/lib/content";
import { breadcrumbSchema, pageMetadata } from "@/lib/metadata";
import { imageUrl } from "@/lib/images";
import { getPublishedRecord, getPublishedRecords } from "@/lib/cms/public";
import { getPublishedRecord as getPageRecord } from "@/lib/cms/public";
import { mergeRoutePageSections } from "@/lib/cms/route-page-sections";

export const dynamicParams = true;
export function generateStaticParams() { return posts.map((post) => ({ slug: post.slug })); }
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const record = await getPublishedRecord("blogPosts", params.slug);
  const post = record ? { ...(record.data as typeof posts[number]), title: record.title, slug: record.slug ?? params.slug, excerpt: String(record.data?.excerpt ?? "") } : posts.find((item) => item.slug === params.slug);
  if (!post) return {};
  return pageMetadata(post.title, post.excerpt, `/blog/${post.slug}`, post.image);
}

function formatDate(date: string) { return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }); }

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const [record, cmsPosts, pageRecord] = await Promise.all([getPublishedRecord("blogPosts", params.slug), getPublishedRecords("blogPosts"), getPageRecord("pages", "blog-detail")]);
  const sections = mergeRoutePageSections("blog-detail", pageRecord?.data?.sections);
  const post = record ? {
    ...(record.data as typeof posts[number]), title: record.title, slug: record.slug ?? params.slug,
    excerpt: String(record.data?.excerpt ?? ""), image: String(record.data?.image ?? "/images/blog/study-destination.webp"), imageAlt: String(record.data?.imageAlt ?? ""),
    category: String(record.data?.category ?? "Study Abroad"), date: String(record.data?.date ?? ""), author: String(record.data?.author ?? "Desire Editorial Team"),
    minutes: Number(record.data?.minutes) || 4, body: Array.isArray(record.data?.body) ? record.data.body.filter((item: unknown): item is string => typeof item === "string") : [],
  } : posts.find((item) => item.slug === params.slug);
  if (!post) notFound();
  const publishedPosts = cmsPosts === null ? posts : cmsPosts.map((item) => ({ ...(item.data as typeof posts[number]), title: item.title, slug: item.slug ?? "" }));
  const related = publishedPosts.filter((item) => item.slug !== post.slug && item.category === post.category).slice(0,2);
  const articleSchema = { "@context": "https://schema.org", "@type": "Article", headline: post.title, description: post.excerpt, image: `${site.domain}${imageUrl(post.image, 1200)}`, datePublished: post.date, dateModified: post.date, author: { "@type": "Organization", name: post.author }, publisher: { "@type": "EducationalOrganization", name: site.name, url: site.domain }, mainEntityOfPage: `${site.domain}/blog/${post.slug}` };
  const crumbs = [{ label: "Journal", href: "/blog" }, { label: post.title }];
  return <>
    <JsonLd data={articleSchema} /><JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Journal", item: `${site.domain}/blog` }, { name: post.title, item: `${site.domain}/blog/${post.slug}` }])} />
    {sections.article.visible !== false && <header className="article-hero shell"><Breadcrumb items={crumbs} /><span className="eyebrow"><i />{post.archived ? `${String(sections.article.archivedPrefix)} · ${post.category}` : post.category}</span><h1>{post.title}</h1><p className="article-excerpt">{post.excerpt}</p><div className="article-byline"><span>{post.author}</span><span>{formatDate(post.date)}</span><span>{post.minutes} {String(sections.article.readTimeSuffix)}</span></div>{post.archiveNote && <p className="review-note">{post.archiveNote}</p>}</header>}
    {sections.article.visible !== false && <figure className="article-image"><Picture photo={post.image} alt={post.imageAlt} width={1200} priority /><figcaption>{String(sections.article.imageCaption)}</figcaption></figure>}
    {sections.body.visible !== false && <article className="narrow article-body">{post.body.map((paragraph: string, i: number) => <p key={i}>{paragraph}</p>)}{post.archived ? <p className="review-note">{String(sections.body.archivedNote)}</p> : <p className="review-note">{String(sections.body.currentNote)}</p>}
      {sections.related.visible !== false && <div className="article-related"><span className="eyebrow"><i />{String(sections.related.eyebrow)}</span>{related.length ? <div className="related-list">{related.map((item) => <Link key={item.slug} href={`/blog/${item.slug}`}>{item.title}</Link>)}</div> : <p>{String(sections.related.emptyPrefix)} <Link className="text-link" href="/study-abroad">{String(sections.related.destinationsLabel)} <ArrowUpRight size={14} /></Link> or read more in the <Link className="text-link" href="/blog">{String(sections.related.journalLabel)} <ArrowUpRight size={14} /></Link>.</p>}</div>}
    </article>}
    {sections.callToAction.visible !== false && <CTASection title={String(sections.callToAction.title)} copy={String(sections.callToAction.copy)} button={String(sections.callToAction.button)} href={String(sections.callToAction.href)} />}
  </>;
}
