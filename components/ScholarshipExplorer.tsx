"use client";

import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { scholarshipRecords, type ScholarshipRecord } from "@/lib/scholarship-data";

export function ScholarshipExplorer({ records = scholarshipRecords }: { records?: ScholarshipRecord[] }) {
  const [search, setSearch] = useState("");
  const [destination, setDestination] = useState("");
  const [level, setLevel] = useState("");
  const [type, setType] = useState("");
  const matches = useMemo(() => records.filter((record) =>
    (!destination || record.country === destination) &&
    (!level || record.level === level) &&
    (!type || record.type.toLowerCase().includes(type.toLowerCase())) &&
    (!search || [record.title, record.institution, record.coverage, record.eligibility].some((value) => value.toLowerCase().includes(search.toLowerCase())))
  ), [destination, level, search, type, records]);
  const destinations = Array.from(new Set(records.map((record) => record.country).filter(Boolean)));
  const levels = Array.from(new Set(records.map((record) => record.level).filter(Boolean)));
  const types = Array.from(new Set(records.map((record) => record.type).filter(Boolean)));
  return <div className="tool-panel scholarship-panel">
    <div className="tool-panel-heading"><div><span className="eyebrow"><i />Official-source starter list</span><h2>Find scholarship information.</h2><p>These two opportunities were checked against institution pages on 8 December 2026. They are a small starting list, not a complete awards register. Verify current terms and eligibility before relying on funding.</p></div></div>
    <div className="scholarship-filters"><label>Search<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Award or institution" /></label><label>Destination<select value={destination} onChange={(event) => setDestination(event.target.value)}><option value="">All destinations</option>{destinations.map((item) => <option key={item}>{item}</option>)}</select></label><label>Study level<select value={level} onChange={(event) => setLevel(event.target.value)}><option value="">All levels</option>{levels.map((item) => <option key={item}>{item}</option>)}</select></label><label>Scholarship type<select value={type} onChange={(event) => setType(event.target.value)}><option value="">All types</option>{types.map((item) => <option key={item}>{item}</option>)}</select></label></div>
    <div className="programme-results-heading"><strong>{matches.length} {matches.length === 1 ? "opportunity" : "opportunities"}</strong><span>Read the institution's current award conditions before relying on funding.</span></div>
    {matches.length ? <div className="scholarship-results">{matches.map((record) => <article className="scholarship-result-card" key={record.id}>
      <div className="course-result-heading"><div><span className="eyebrow"><i />{record.country} · {record.level}</span><h3>{record.title}</h3><p>{record.institution}</p></div><span className="course-qualification">{record.type}</span></div>
      <dl className="scholarship-facts"><div><dt>Coverage</dt><dd>{record.coverage}</dd></div><div><dt>Who may qualify</dt><dd>{record.eligibility}</dd></div><div><dt>How to apply</dt><dd>{record.application}</dd></div><div><dt>Timing</dt><dd>{record.timing}</dd></div></dl>
      {record.officialUrl ? <a className="text-link" href={record.officialUrl} target="_blank" rel="noreferrer">Check current official award details <ArrowRight size={15} /></a> : <p className="review-note">Add an official source URL before publishing this opportunity.</p>}
      <p className="course-source-date">Source checked {new Date(`${record.reviewedAt}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}. Funding is competitive and never guaranteed.</p>
    </article>)}</div> : <div className="empty-directory"><strong>No scholarship listings match those filters.</strong><p>Clear a filter or check the official award pages for other opportunities.</p><div className="course-source-links"><Link href="/study-abroad/new-zealand/scholarships">New Zealand award research <ArrowRight size={15} /></Link><Link href="/study-abroad/usa/scholarships-and-financial-aid">USA award research <ArrowRight size={15} /></Link></div></div>}
  </div>;
}
