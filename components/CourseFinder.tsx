"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { countries } from "@/lib/content";
import { courseCatalogue } from "@/lib/course-catalogue";

const emptyFilters = { country: "", level: "", subject: "", institution: "", location: "", qualification: "", duration: "", intake: "", tuition: "" };
type FilterKey = keyof typeof emptyFilters;
type Candidate = { title: string; institution: string; fee: string; intake: string; source?: string };
const labels: Record<FilterKey, string> = { country: "Destination", level: "Study level", subject: "Subject area", institution: "Institution", location: "City or campus", qualification: "Qualification", duration: "Duration", intake: "Intake", tuition: "Annual tuition ceiling" };

export function CourseFinder() {
  const [filters, setFilters] = useState(emptyFilters);
  const [search, setSearch] = useState("");
  const [showCompare, setShowCompare] = useState(false);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [draft, setDraft] = useState({ title: "", institution: "", fee: "", intake: "" });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSearch(params.get("q") || "");
    setFilters({
      country: params.get("country") || "", level: params.get("level") || "", subject: params.get("subject") || "",
      institution: params.get("institution") || "", location: params.get("location") || "", qualification: params.get("qualification") || "",
      duration: params.get("duration") || "", intake: params.get("intake") || "", tuition: params.get("tuition") || "",
    });
  }, []);

  const matching = useMemo(() => {
    const query = search.trim().toLowerCase();
    const textKeys = ["level", "subject", "institution", "location", "qualification", "duration", "intake"] as const;
    return courseCatalogue.filter((course) => {
      if (filters.country && course.countrySlug !== filters.country) return false;
      if (query && ![course.title, course.subject, course.institution, course.qualification].some((value) => value.toLowerCase().includes(query))) return false;
      if (textKeys.some((key) => filters[key] && !course[key].toLowerCase().includes(filters[key].toLowerCase()))) return false;
      if (filters.tuition && filters.country && course.tuitionMax > Number(filters.tuition)) return false;
      return true;
    });
  }, [filters, search]);

  const shareHref = useMemo(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => value && params.set(key, value));
    if (search) params.set("q", search);
    const query = params.toString();
    return `/courses${query ? `?${query}` : ""}`;
  }, [filters, search]);

  function update(key: FilterKey, value: string) { setFilters((current) => ({ ...current, [key]: value })); }
  function addManualCandidate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.title.trim() || candidates.length >= 3) return;
    setCandidates((current) => [...current, draft]);
    setDraft({ title: "", institution: "", fee: "", intake: "" });
  }
  function addCourse(course: (typeof courseCatalogue)[number]) {
    if (candidates.length >= 3 || candidates.some((item) => item.title === course.title && item.institution === course.institution)) return;
    setCandidates((current) => [...current, { title: course.title, institution: course.institution, fee: course.tuitionLabel, intake: course.intake, source: course.officialUrl }]);
    setShowCompare(true);
  }

  const hasFilters = Boolean(search || Object.values(filters).some(Boolean));
  return <div className="tool-panel course-finder-panel">
    <div className="tool-panel-heading"><div><span className="eyebrow"><i />Course and provider search</span><h2>Start a shortlist.</h2><p>Explore a small starter set checked against official programme and fee pages on 8 December 2026. Confirm every detail with the institution before applying.</p></div></div>
    <label className="course-search-label">Search course, subject or provider<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="e.g. computer science" /></label>
    <div className="course-filter-grid">{(Object.keys(labels) as FilterKey[]).map((key) => <label key={key}>{labels[key]}{key === "country" ? <select value={filters[key]} onChange={(event) => update(key, event.target.value)}><option value="">Any destination</option>{countries.map((country) => <option key={country.slug} value={country.slug}>{country.name}</option>)}</select> : key === "level" ? <select value={filters[key]} onChange={(event) => update(key, event.target.value)}><option value="">Any level</option><option>Bachelor's</option><option>Master's</option><option>Doctoral</option><option>Other</option></select> : <input aria-label={labels[key]} type={key === "tuition" ? "number" : "text"} min={key === "tuition" ? "0" : undefined} value={filters[key]} onChange={(event) => update(key, event.target.value)} placeholder={key === "tuition" ? "Choose destination first" : "Optional filter"} />}</label>)}</div>
    <div className="course-finder-actions"><Link className="text-link" href={shareHref}>Open shareable search URL <ArrowRight size={15} /></Link><button className="text-button" type="button" onClick={() => { setFilters(emptyFilters); setSearch(""); window.history.replaceState({}, "", "/courses"); }}>Clear filters</button><Link className="text-link" href="/universities">Browse institution directory <ArrowRight size={15} /></Link></div>
    {filters.tuition && !filters.country && <p className="filter-hint">Choose a destination to apply the annual tuition ceiling in NZD or USD.</p>}
    <div className="programme-results-heading"><strong>{matching.length} programme{matching.length === 1 ? "" : "s"}</strong><span>Fees are shown in the destination currency and may exclude additional charges.</span></div>
    {matching.length ? <div className="programme-results">{matching.map((course) => <article className="course-result-card" key={course.id}>
      <div className="course-result-heading"><div><span className="eyebrow"><i />{course.country} · {course.level}</span><h3><Link href={`/courses/${course.id}`}>{course.title}</Link></h3><p>{course.institution} · {course.location}</p></div><span className="course-qualification">{course.qualification}</span></div>
      <dl className="course-facts"><div><dt>Subject</dt><dd>{course.subject}</dd></div><div><dt>Duration</dt><dd>{course.duration}</dd></div><div><dt>Intake</dt><dd>{course.intake}</dd></div><div><dt>Annual tuition</dt><dd>{course.tuitionLabel}</dd></div></dl>
      <p className="course-tuition-note">{course.tuitionNote}</p>
      <div className="course-source-links"><a href={course.officialUrl} target="_blank" rel="noreferrer">Programme page <ArrowRight size={14} /></a><a href={course.admissionsUrl} target="_blank" rel="noreferrer">Entry requirements <ArrowRight size={14} /></a>{course.englishRequirementsUrl && <a href={course.englishRequirementsUrl} target="_blank" rel="noreferrer">English evidence <ArrowRight size={14} /></a>}<a href={course.tuitionUrl} target="_blank" rel="noreferrer">Tuition source <ArrowRight size={14} /></a>{course.durationUrl && <a href={course.durationUrl} target="_blank" rel="noreferrer">Duration source <ArrowRight size={14} /></a>}{course.intakeUrl && <a href={course.intakeUrl} target="_blank" rel="noreferrer">Intake source <ArrowRight size={14} /></a>}<span>Checked {new Date(`${course.reviewedAt}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</span></div>
      <button className="text-button" type="button" onClick={() => addCourse(course)} disabled={candidates.length >= 3 || candidates.some((item) => item.title === course.title && item.institution === course.institution)}><Plus size={15} /> Add to comparison</button>
    </article>)}</div> : <div className="empty-directory"><strong>{hasFilters ? "No programme matches those filters." : "No programme records are available."}</strong><p>Try another search or clear some filters. This starter list is limited to records checked on the source-review date shown for each programme.</p></div>}

    <div className="compare-workspace" id="comparison"><div className="compare-workspace-heading"><div><span className="eyebrow"><i />Personal comparison</span><h3>Compare up to three options.</h3></div><button className="text-button" type="button" onClick={() => setShowCompare(!showCompare)}>{showCompare ? "Hide form" : "Add your own option"} <Plus size={15} /></button></div>
      {showCompare && <form className="candidate-form" onSubmit={addManualCandidate}><label>Programme or course title<input value={draft.title} required onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} /></label><label>Institution<input value={draft.institution} onChange={(event) => setDraft((current) => ({ ...current, institution: event.target.value }))} /></label><label>Tuition per year (as published)<input value={draft.fee} onChange={(event) => setDraft((current) => ({ ...current, fee: event.target.value }))} /></label><label>Intake or deadline<input value={draft.intake} onChange={(event) => setDraft((current) => ({ ...current, intake: event.target.value }))} /></label><button className="button button-primary" type="submit" disabled={candidates.length >= 3}>Add to comparison</button><p>Your comparison stays in this page and is cleared when you leave.</p></form>}
      {candidates.length > 0 && <div className="comparison-table-wrap"><table className="comparison-table"><thead><tr><th>Detail</th>{candidates.map((candidate, index) => <th key={`${candidate.title}-${index}`}>{candidate.title}<button type="button" aria-label={`Remove ${candidate.title}`} onClick={() => setCandidates((current) => current.filter((_, i) => i !== index))}><Trash2 size={14} /></button></th>)}</tr></thead><tbody><tr><th>Institution</th>{candidates.map((item, i) => <td key={i}>{item.institution || "Add from official source"}</td>)}</tr><tr><th>Tuition / year</th>{candidates.map((item, i) => <td key={i}>{item.fee || "Check provider"}</td>)}</tr><tr><th>Intake / deadline</th>{candidates.map((item, i) => <td key={i}>{item.intake || "Check provider"}</td>)}</tr><tr><th>Source</th>{candidates.map((item, i) => <td key={i}>{item.source ? <a href={item.source} target="_blank" rel="noreferrer">Official programme page</a> : "Visitor-entered details"}</td>)}</tr></tbody></table></div>}
    </div>
  </div>;
}
