"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import Picture from "@/components/Picture";
import { posts } from "@/lib/content";

const categories = ["All", "Study Abroad", "Student Visa", "IELTS and PTE", "Scholarships", "University Updates", "Admission Guidance", "Student Success", "Company News"];
function prettyDate(date: string) { return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }); }
type BlogDirectoryCopy = { allLabel?: string; featuredLabel?: string; readLabel?: string; searchPlaceholder?: string; filterLabel?: string; resultSummary?: string; emptyTitle?: string; emptyCopy?: string; emptyListTitle?: string; emptyListCopy?: string };

export default function BlogDirectory({ articles = posts, categoryNames = categories.slice(1), copy = {} }: { articles?: typeof posts; categoryNames?: string[]; copy?: BlogDirectoryCopy }) {
  const labels = { allLabel: "All", featuredLabel: "Featured", readLabel: "Read the article", searchPlaceholder: "Search articles", filterLabel: "Filter articles by category", resultSummary: "Helpful, original guidance from Desire", emptyTitle: "There are no published articles at the moment.", emptyCopy: "Helpful, original guidance from Desire", emptyListTitle: "No articles in this view.", emptyListCopy: "Try another topic or search term.", ...copy };
  const [category, setCategory] = useState(labels.allLabel);
  const [query, setQuery] = useState("");
  const categoryOptions = [labels.allLabel, ...categoryNames];
  const featured = articles[0];
  const filtered = useMemo(() => articles.slice(1).filter((post) => (category === labels.allLabel || post.category === category) && (!query || `${post.title} ${post.excerpt}`.toLowerCase().includes(query.toLowerCase()))), [articles, category, labels.allLabel, query]);
  if (!featured) return <div className="empty-state"><strong>{labels.emptyTitle}</strong><p>{labels.emptyCopy}</p></div>;
  return <>
    <article className="blog-featured"><Link href={`/blog/${featured.slug}`} className="blog-featured-image"><Picture photo={featured.image} alt="" width={1000} /></Link><div className="blog-featured-copy"><span className="eyebrow"><i />{labels.featuredLabel} · {featured.category}</span><h2><Link href={`/blog/${featured.slug}`}>{featured.title}</Link></h2><p>{featured.excerpt}</p><div className="article-byline"><span>{featured.author}</span><span>{prettyDate(featured.date)}</span><span>{featured.minutes} min read</span></div><div style={{ marginTop: 21 }}><Link className="text-link" href={`/blog/${featured.slug}`}>{labels.readLabel} <ArrowUpRight size={16} /></Link></div></div></article>
    <div className="blog-filter-bar"><div className="category-buttons" role="group" aria-label={labels.filterLabel}>{categoryOptions.map((item) => <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)} aria-pressed={category === item}>{item}</button>)}</div><label className="search-control blog-search-wrap"><Search size={15} /><input className="blog-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={labels.searchPlaceholder} aria-label={labels.searchPlaceholder} /></label></div>
    <div className="blog-results"><div className="directory-summary"><span>{filtered.length} articles</span><span>{labels.resultSummary}</span></div><div className="journal-grid">{filtered.map((post) => <article className="journal-card" key={post.slug}><Link className="journal-image" href={`/blog/${post.slug}`}><Picture photo={post.image} alt="" width={700} /></Link><div className="journal-meta">{post.category}{post.archived && <><i /><span>Source archive</span></>}<i />{prettyDate(post.date)}</div><h3><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3><p>{post.excerpt}</p><div className="journal-footer"><span>{post.author} · {post.minutes} min</span><Link href={`/blog/${post.slug}`} aria-label={`Read ${post.title}`}><ArrowUpRight size={16} /></Link></div></article>)}</div>{!filtered.length && <div className="empty-state"><strong>{labels.emptyListTitle}</strong><p>{labels.emptyListCopy}</p></div>}</div>
  </>;
}