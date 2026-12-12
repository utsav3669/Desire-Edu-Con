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

export const dynamicParams = false;
export function generateStaticParams() { return posts.map((post) => ({ slug: post.slug })); }
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const post = posts.find((item) => item.slug === params.slug);
  if (!post) return {};
  return pageMetadata(post.title, post.excerpt, `/blog/${post.slug}`, post.image);
}

function formatDate(date: string) { return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }); }

export default function ArticlePage({ params }: { params: { slug: string } }) {
  const post = posts.find((item) => item.slug === params.slug);
  if (!post) notFound();
  const related = posts.filter((item) => item.slug !== post.slug && item.category === post.category).slice(0,2);
  const articleSchema = { "@context": "https://schema.org", "@type": "Article", headline: post.title, description: post.excerpt, image: `${site.domain}${imageUrl(post.image, 1200)}`, datePublished: post.date, dateModified: post.date, author: { "@type": "Organization", name: post.author }, publisher: { "@type": "EducationalOrganization", name: site.name, url: site.domain }, mainEntityOfPage: `${site.domain}/blog/${post.slug}` };
  const crumbs = [{ label: "Journal", href: "/blog" }, { label: post.title }];
  return <>
    <JsonLd data={articleSchema} /><JsonLd data={breadcrumbSchema([{ name: "Home", item: site.domain }, { name: "Journal", item: `${site.domain}/blog` }, { name: post.title, item: `${site.domain}/blog/${post.slug}` }])} />
    <header className="article-hero shell"><Breadcrumb items={crumbs} /><span className="eyebrow"><i />{post.archived ? `Source archive · ${post.category}` : post.category}</span><h1>{post.title}</h1><p className="article-excerpt">{post.excerpt}</p><div className="article-byline"><span>{post.author}</span><span>{formatDate(post.date)}</span><span>{post.minutes} min read</span></div>{post.archiveNote && <p className="review-note">{post.archiveNote}</p>}</header>
    <figure className="article-image"><Picture photo={post.image} alt={post.imageAlt} width={1200} priority /></figure>
    <article className="narrow article-body">{post.body.map((paragraph, i) => <p key={i}>{paragraph}</p>)}{post.archived ? <p className="review-note">This archived content records what the company website published at the time. Confirm current course availability, offers, requirements and deadlines directly with the institution.</p> : <p className="review-note">This article provides general study planning information. Requirements vary by institution, course and applicant. Use the official sources linked from the relevant destination page for current details.</p>}
      <div className="article-related"><span className="eyebrow"><i />Related reading</span>{related.length ? <div className="related-list">{related.map((item) => <Link key={item.slug} href={`/blog/${item.slug}`}>{item.title}</Link>)}</div> : <p>Explore <Link className="text-link" href="/study-abroad">study destinations <ArrowUpRight size={14} /></Link> or read more in the <Link className="text-link" href="/blog">journal <ArrowUpRight size={14} /></Link>.</p>}</div>
    </article>
    <CTASection title="Make your next question a starting point." copy="Speak with the Desire team about your study plans and what to research next." />
  </>;
}
