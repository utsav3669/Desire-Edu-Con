"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { institutions } from "@/lib/content";
import { slugify } from "@/lib/slugs";

type DirectoryInstitution = { name: string; country: string; slug: string; url?: string; status?: string; statusUrl?: string; recordSlug?: string };

export default function UniversityDirectory({ initialCountry = "", initialQuery = "", items = institutions, copy = {} }: { initialCountry?: string; initialQuery?: string; items?: DirectoryInstitution[]; copy?: Record<string, unknown> }) {
  const [country, setCountry] = useState(initialCountry);
  const [query, setQuery] = useState(initialQuery);
  const text = (key: string, fallback: string) => typeof copy[key] === "string" ? copy[key] as string : fallback;
  const filtered = useMemo(() => items.filter((institution) => {
    const countryMatch = !country || institution.country.toLowerCase() === country.toLowerCase();
    const queryMatch = !query || institution.name.toLowerCase().includes(query.toLowerCase());
    return countryMatch && queryMatch;
  }), [country, query, items]);
  const countryOptions = Array.from(new Set(items.map((item) => item.country)));
  return <>
    <div className="directory-controls"><label className="search-control"><Search size={16} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={text("searchPlaceholder", "Search an institution")} aria-label={text("searchAriaLabel", "Search by institution name")} /></label><label className="sr-only" htmlFor="country-filter">{text("filterAriaLabel", "Filter by destination")}</label><select id="country-filter" className="filter-control" value={country} onChange={(event) => setCountry(event.target.value)}><option value="">{text("allDestinationsLabel", "All destinations")}</option>{countryOptions.map((item) => <option key={item} value={item}>{item}</option>)}</select></div>
    <div className="directory-summary"><span>{filtered.length} {text("countLabel", "institutions")}</span><span>{text("summaryLabel", "Listed on the current Desire website")}</span></div>
    <div className="directory-grid">{filtered.map((institution) => {
      const profileSlug = institution.recordSlug ?? slugify(institution.name);
      return <article className="institution-card" key={`${institution.country}-${institution.name}`}><div><span className="institution-type">{institution.country} · {text("institutionTypeLabel", "Institution")}</span><h3><Link href={`/universities/${profileSlug}`}>{institution.name}</Link></h3>{institution.status && <span className="institution-status">{institution.status}</span>}</div><div className="institution-card-foot"><Link href={`/universities/${profileSlug}`}>{text("profileLinkLabel", "View research profile")} <ArrowUpRight size={13} /></Link>{institution.url ? <a href={institution.url} target="_blank" rel="noreferrer">{text("officialLinkLabel", "Official website")} <ArrowUpRight size={13} /></a> : institution.statusUrl ? <a href={institution.statusUrl} target="_blank" rel="noreferrer">{text("statusLinkLabel", "Status notice")} <ArrowUpRight size={13} /></a> : <span>{text("confirmLabel", "Confirm listing")}</span>}</div></article>;
    })}{!filtered.length && <div className="empty-state">{text("emptyState", "No institutions match those filters. Try another name or destination.")}</div>}</div>
  </>;
}
