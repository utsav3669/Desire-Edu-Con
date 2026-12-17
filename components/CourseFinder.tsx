"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { countries } from "@/lib/content";
import { courseCatalogue, type CourseRecord } from "@/lib/course-catalogue";

const emptyFilters = { country: "", level: "", subject: "", institution: "", location: "", qualification: "", duration: "", intake: "", tuition: "" };
type FilterKey = keyof typeof emptyFilters;
type Candidate = { title: string; institution: string; fee: string; intake: string; source?: string };
const labels: Record<FilterKey, string> = { country: "Destination", level: "Study level", subject: "Subject area", institution: "Institution", location: "City or campus", qualification: "Qualification", duration: "Duration", intake: "Intake", tuition: "Annual tuition ceiling" };

export function CourseFinder({ records = courseCatalogue, destinations = countries.map(({ slug, name }) => ({ slug, name })), copy = {} }: { records?: CourseRecord[]; destinations?: Array<{ slug: string; name: string }>; copy?: Record<string, unknown> }) {
  const text = (key: string, fallback: string) => typeof copy[key] === "string" && String(copy[key]).trim() ? String(copy[key]) : fallback;
  const object = (key: string, fallback: Record<string, string>) => ({ ...fallback, ...(copy[key] && typeof copy[key] === "object" && !Array.isArray(copy[key]) ? copy[key] as Record<string, string> : {}) });
  const list = (key: string, fallback: string[]) => Array.isArray(copy[key]) ? (copy[key] as unknown[]).filter((item): item is string => typeof item === "string") : fallback;
  const filterLabels = object("filterLabels", labels);
  const courseFields = object("courseFields", { subject: "Subject", duration: "Duration", intake: "Intake", tuition: "Annual tuition" });
  const sourceLabels = object("sourceLabels", { programme: "Programme page", entry: "Entry requirements", english: "English evidence", tuition: "Tuition source", duration: "Duration source", intake: "Intake source", checked: "Checked" });
  const tableFields = object("tableFields", { detail: "Detail", institution: "Institution", tuition: "Tuition / year", intake: "Intake / deadline", source: "Source" });
  const comparisonFallbacks = object("comparisonFallbacks", { institution: "Add from official source", tuition: "Check provider", intake: "Check provider", source: "Visitor-entered details", officialLink: "Official programme page" });
  const levelOptions = list("levelOptions", ["Bachelor's", "Master's", "Doctoral", "Other"]);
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
    return records.filter((course) => {
      if (filters.country && course.countrySlug !== filters.country) return false;
      if (query && ![course.title, course.subject, course.institution, course.qualification].some((value) => value.toLowerCase().includes(query))) return false;
      if (textKeys.some((key) => filters[key] && !course[key].toLowerCase().includes(filters[key].toLowerCase()))) return false;
      if (filters.tuition && filters.country && course.tuitionMax > Number(filters.tuition)) return false;
      return true;
    });
  }, [filters, search, records]);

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
  function addCourse(course: CourseRecord) {
    if (candidates.length >= 3 || candidates.some((item) => item.title === course.title && item.institution === course.institution)) return;
    setCandidates((current) => [...current, { title: course.title, institution: course.institution, fee: course.tuitionLabel, intake: course.intake, source: course.officialUrl }]);
    setShowCompare(true);
  }

  const hasFilters = Boolean(search || Object.values(filters).some(Boolean));
  return <div className="tool-panel course-finder-panel">
    <div className="tool-panel-heading"><div><span className="eyebrow"><i />{text("eyebrow", "Course and provider search")}</span><h2>{text("heading", "Start a shortlist.")}</h2><p>{text("description", "Explore a small starter set checked against official programme and fee pages on 8 December 2026. Confirm every detail with the institution before applying.")}</p></div></div>
    <label className="course-search-label">{text("searchLabel", "Search course, subject or provider")}<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={text("searchPlaceholder", "e.g. computer science")} /></label>
    <div className="course-filter-grid">{(Object.keys(filterLabels) as FilterKey[]).map((key) => <label key={key}>{filterLabels[key]}{key === "country" ? <select value={filters[key]} onChange={(event) => update(key, event.target.value)}><option value="">{text("anyDestination", "Any destination")}</option>{destinations.map((country) => <option key={country.slug} value={country.slug}>{country.name}</option>)}</select> : key === "level" ? <select value={filters[key]} onChange={(event) => update(key, event.target.value)}><option value="">{text("anyLevel", "Any level")}</option>{levelOptions.map((level) => <option key={level}>{level}</option>)}</select> : <input aria-label={filterLabels[key]} type={key === "tuition" ? "number" : "text"} min={key === "tuition" ? "0" : undefined} value={filters[key]} onChange={(event) => update(key, event.target.value)} placeholder={key === "tuition" ? text("tuitionPlaceholder", "Choose destination first") : text("optionalFilterPlaceholder", "Optional filter")} />}</label>)}</div>
    <div className="course-finder-actions"><Link className="text-link" href={shareHref}>{text("shareUrlLabel", "Open shareable search URL")} <ArrowRight size={15} /></Link><button className="text-button" type="button" onClick={() => { setFilters(emptyFilters); setSearch(""); window.history.replaceState({}, "", "/courses"); }}>{text("clearFiltersLabel", "Clear filters")}</button><Link className="text-link" href={text("directoryLinkUrl", "/universities")}>{text("directoryLinkLabel", "Browse institution directory")} <ArrowRight size={15} /></Link></div>
    {filters.tuition && !filters.country && <p className="filter-hint">{text("tuitionHint", "Choose a destination to apply the annual tuition ceiling in NZD or USD.")}</p>}
    <div className="programme-results-heading"><strong>{matching.length} {matching.length === 1 ? text("resultSingular", "programme") : text("resultPlural", "programmes")}</strong><span>{text("feeNote", "Fees are shown in the destination currency and may exclude additional charges.")}</span></div>
    {matching.length ? <div className="programme-results">{matching.map((course) => <article className="course-result-card" key={course.id}>
      <div className="course-result-heading"><div><span className="eyebrow"><i />{course.country} · {course.level}</span><h3><Link href={`/courses/${course.id}`}>{course.title}</Link></h3><p>{course.institution} · {course.location}</p></div><span className="course-qualification">{course.qualification}</span></div>
      <dl className="course-facts"><div><dt>{courseFields.subject}</dt><dd>{course.subject}</dd></div><div><dt>{courseFields.duration}</dt><dd>{course.duration}</dd></div><div><dt>{courseFields.intake}</dt><dd>{course.intake}</dd></div><div><dt>{courseFields.tuition}</dt><dd>{course.tuitionLabel}</dd></div></dl>
      <p className="course-tuition-note">{course.tuitionNote}</p>
      <div className="course-source-links"><a href={course.officialUrl} target="_blank" rel="noreferrer">{sourceLabels.programme} <ArrowRight size={14} /></a><a href={course.admissionsUrl} target="_blank" rel="noreferrer">{sourceLabels.entry} <ArrowRight size={14} /></a>{course.englishRequirementsUrl && <a href={course.englishRequirementsUrl} target="_blank" rel="noreferrer">{sourceLabels.english} <ArrowRight size={14} /></a>}<a href={course.tuitionUrl} target="_blank" rel="noreferrer">{sourceLabels.tuition} <ArrowRight size={14} /></a>{course.durationUrl && <a href={course.durationUrl} target="_blank" rel="noreferrer">{sourceLabels.duration} <ArrowRight size={14} /></a>}{course.intakeUrl && <a href={course.intakeUrl} target="_blank" rel="noreferrer">{sourceLabels.intake} <ArrowRight size={14} /></a>}<span>{sourceLabels.checked} {new Date(`${course.reviewedAt}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</span></div>
      <button className="text-button" type="button" onClick={() => addCourse(course)} disabled={candidates.length >= 3 || candidates.some((item) => item.title === course.title && item.institution === course.institution)}><Plus size={15} /> {text("compareButtonLabel", "Add to comparison")}</button>
    </article>)}</div> : <div className="empty-directory"><strong>{hasFilters ? text("noMatchTitle", "No programme matches those filters.") : text("noDataTitle", "No programme records are available.")}</strong><p>{text("noResultsCopy", "Try another search or clear some filters. This starter list is limited to records checked on the source-review date shown for each programme.")}</p></div>}

    <div className="compare-workspace" id="comparison"><div className="compare-workspace-heading"><div><span className="eyebrow"><i />{text("compareEyebrow", "Personal comparison")}</span><h3>{text("compareTitle", "Compare up to three options.")}</h3></div><button className="text-button" type="button" onClick={() => setShowCompare(!showCompare)}>{showCompare ? text("hideFormLabel", "Hide form") : text("addOwnOptionLabel", "Add your own option")} <Plus size={15} /></button></div>
      {showCompare && <form className="candidate-form" onSubmit={addManualCandidate}><label>{object("manualFields", { title: "Programme or course title", institution: "Institution", tuition: "Tuition per year (as published)", intake: "Intake or deadline" }).title}<input value={draft.title} required onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} /></label><label>{object("manualFields", { title: "Programme or course title", institution: "Institution", tuition: "Tuition per year (as published)", intake: "Intake or deadline" }).institution}<input value={draft.institution} onChange={(event) => setDraft((current) => ({ ...current, institution: event.target.value }))} /></label><label>{object("manualFields", { title: "Programme or course title", institution: "Institution", tuition: "Tuition per year (as published)", intake: "Intake or deadline" }).tuition}<input value={draft.fee} onChange={(event) => setDraft((current) => ({ ...current, fee: event.target.value }))} /></label><label>{object("manualFields", { title: "Programme or course title", institution: "Institution", tuition: "Tuition per year (as published)", intake: "Intake or deadline" }).intake}<input value={draft.intake} onChange={(event) => setDraft((current) => ({ ...current, intake: event.target.value }))} /></label><button className="button button-primary" type="submit" disabled={candidates.length >= 3}>Add to comparison</button><p>{text("keepLocalNote", "Your comparison stays in this page and is cleared when you leave.")}</p></form>}
      {candidates.length > 0 && <div className="comparison-table-wrap"><table className="comparison-table"><thead><tr><th>{tableFields.detail}</th>{candidates.map((candidate, index) => <th key={`${candidate.title}-${index}`}>{candidate.title}<button type="button" aria-label={`Remove ${candidate.title}`} onClick={() => setCandidates((current) => current.filter((_, i) => i !== index))}><Trash2 size={14} /></button></th>)}</tr></thead><tbody><tr><th>{tableFields.institution}</th>{candidates.map((item, i) => <td key={i}>{item.institution || comparisonFallbacks.institution}</td>)}</tr><tr><th>{tableFields.tuition}</th>{candidates.map((item, i) => <td key={i}>{item.fee || comparisonFallbacks.tuition}</td>)}</tr><tr><th>{tableFields.intake}</th>{candidates.map((item, i) => <td key={i}>{item.intake || comparisonFallbacks.intake}</td>)}</tr><tr><th>{tableFields.source}</th>{candidates.map((item, i) => <td key={i}>{item.source ? <a href={item.source} target="_blank" rel="noreferrer">{comparisonFallbacks.officialLink}</a> : comparisonFallbacks.source}</td>)}</tr></tbody></table></div>}
    </div>
  </div>;
}
