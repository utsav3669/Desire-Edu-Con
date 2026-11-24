"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { institutions } from "@/lib/content";

export default function UniversityDirectory({ initialCountry = "", initialQuery = "" }: { initialCountry?: string; initialQuery?: string }) {
  const [country, setCountry] = useState(initialCountry);
  const [query, setQuery] = useState(initialQuery);
  const filtered = useMemo(() => institutions.filter((institution) => {
    const countryMatch = !country || institution.country.toLowerCase() === country.toLowerCase();
    const queryMatch = !query || institution.name.toLowerCase().includes(query.toLowerCase());
    return countryMatch && queryMatch;
  }), [country, query]);
  const countryOptions = Array.from(new Set(institutions.map((item) => item.country)));
  return <>
    <div className="directory-controls"><label className="search-control"><Search size={16} /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search an institution" aria-label="Search by institution name" /></label><label className="sr-only" htmlFor="country-filter">Filter by destination</label><select id="country-filter" className="filter-control" value={country} onChange={(e) => setCountry(e.target.value)}><option value="">All destinations</option>{countryOptions.map((item) => <option key={item} value={item}>{item}</option>)}</select></div>
    <div className="directory-summary"><span>{filtered.length} institutions</span><span>Listed on the current Desire website</span></div>
    <div className="directory-grid">{filtered.map((institution) => <article className="institution-card" key={`${institution.country}-${institution.name}`}><div><span className="institution-type">{institution.country} · Institution</span><h3>{institution.name}</h3>{institution.status && <span className="institution-status">{institution.status}</span>}</div><div className="institution-card-foot"><span>Admission information on the institution site</span>{institution.url ? <a href={institution.url} target="_blank" rel="noreferrer">Official website <ArrowUpRight size={13} /></a> : institution.statusUrl ? <a href={institution.statusUrl} target="_blank" rel="noreferrer">Status notice <ArrowUpRight size={13} /></a> : <span>Confirm listing</span>}</div></article>)}{!filtered.length && <div className="empty-state">No institutions match those filters. Try another name or destination.</div>}</div>
  </>;
}
