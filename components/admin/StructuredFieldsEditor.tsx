"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2 } from "lucide-react";

type FieldType = "text" | "number" | "boolean" | "array" | "object";
type PathPart = string | number;

function labelFor(key: string) {
  return key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").replace(/^./, (value) => value.toUpperCase());
}

function parseObject(source: string): Record<string, unknown> | null {
  try {
    const value = JSON.parse(source);
    return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
  } catch { return null; }
}

function blankFor(value: unknown): unknown {
  if (typeof value === "string") return "";
  if (typeof value === "number") return 0;
  if (typeof value === "boolean") return false;
  if (Array.isArray(value)) return [];
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, blankFor(item)]));
  return "";
}

function isMediaField(path: PathPart[]) {
  const last = path.at(-1);
  const key = String(typeof last === "number" ? path.at(-2) ?? "" : last ?? "").toLowerCase();
  return /^(image|photo|video|poster|thumbnail|logo|favicon|asset|src)$/.test(key)
    || /(image|photo|poster|thumbnail|backgroundvideos?|backgroundimages?)$/.test(key);
}

function pathLabel(path: PathPart[]) { return path.map((part) => typeof part === "number" ? `Item ${part + 1}` : labelFor(part)).join(" / "); }

function FieldNode({
  name, path, value, onChange, onRemove, onMove, onPickMedia,
}: {
  name: string;
  path: PathPart[];
  value: unknown;
  onChange: (path: PathPart[], value: unknown) => void;
  onRemove?: () => void;
  onMove?: (direction: -1 | 1) => void;
  onPickMedia: (path: PathPart[]) => void;
}) {
  const [newKey, setNewKey] = useState("");
  const [newType, setNewType] = useState<FieldType>("text");
  const pathString = path.map(String).join(".");
  const nested = value !== null && typeof value === "object";
  const multiline = typeof value === "string" && (value.length > 120 || value.includes("\n"));
  const label = name.startsWith("__item:") ? name.slice(7) : labelFor(name);

  function addObjectField() {
    const key = newKey.trim();
    if (!key || !value || typeof value !== "object" || Array.isArray(value) || Object.prototype.hasOwnProperty.call(value, key)) return;
    const defaults: Record<FieldType, unknown> = { text: "", number: 0, boolean: false, array: [], object: {} };
    onChange(path, { ...(value as Record<string, unknown>), [key]: defaults[newType] });
    setNewKey("");
  }

  function addArrayItem() {
    if (!Array.isArray(value)) return;
    const item = value.length ? blankFor(value[0]) : "";
    onChange(path, [...value, item]);
  }

  return <div className={`admin-node ${Array.isArray(value) ? "admin-node-list" : nested ? "admin-node-object" : "admin-node-leaf"}`}>
    {nested ? <details open className="admin-node-details">
      <summary className="admin-node-summary">
        <span>{label}{Array.isArray(value) ? ` (${value.length})` : ""}</span>
        <span className="admin-node-actions" onClick={(event) => event.preventDefault()}>
          {onMove && <><button type="button" disabled={path.at(-1) === 0} title={`Move ${label} up`} onClick={() => onMove(-1)}><ArrowUp size={13} /></button><button type="button" title={`Move ${label} down`} onClick={() => onMove(1)}><ArrowDown size={13} /></button></>}
          {onRemove && <button type="button" title={`Remove ${label}`} onClick={onRemove}><Trash2 size={13} /></button>}
        </span>
      </summary>
      {Array.isArray(value) ? <div className="admin-node-children">
        {value.map((item, index) => {
          const itemTitle = item && typeof item === "object" && !Array.isArray(item)
            ? ["title", "name", "heading", "question", "label", "country", "slug"].map((key) => (item as Record<string, unknown>)[key]).find((entry) => typeof entry === "string" && entry.trim())
            : undefined;
          return <FieldNode key={`${pathString}.${index}`} name={typeof itemTitle === "string" ? `__item:${itemTitle}` : `__item:Item ${index + 1}`} path={[...path, index]} value={item} onChange={onChange} onPickMedia={onPickMedia}
            onRemove={() => onChange(path, value.filter((_, itemIndex) => itemIndex !== index))}
            onMove={(direction) => { const target = index + direction; if (target < 0 || target >= value.length) return; const next = [...value]; [next[index], next[target]] = [next[target], next[index]]; onChange(path, next); }} />;
        })}
        <button type="button" className="admin-secondary-button admin-small admin-node-add" onClick={addArrayItem}><Plus size={13} />Add item</button>
      </div> : <div className="admin-node-children">
        {Object.entries(value as Record<string, unknown>).map(([key, fieldValue]) => <FieldNode key={`${pathString}.${key}`} name={key} path={[...path, key]} value={fieldValue} onChange={onChange} onPickMedia={onPickMedia} onRemove={() => { const next = { ...(value as Record<string, unknown>) }; delete next[key]; onChange(path, next); }} />)}
        <div className="admin-field-add admin-node-field-add"><label>New field<input value={newKey} onChange={(event) => setNewKey(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addObjectField(); } }} placeholder="Field name" /></label><label>Type<select value={newType} onChange={(event) => setNewType(event.target.value as FieldType)}><option value="text">Text</option><option value="number">Number</option><option value="boolean">Yes / no</option><option value="array">List</option><option value="object">Section / group</option></select></label><button type="button" className="admin-secondary-button admin-small" onClick={addObjectField} disabled={!newKey.trim() || Object.prototype.hasOwnProperty.call(value as object, newKey.trim())}><Plus size={13} />Add field</button></div>
      </div>}
    </details> : <div className="admin-node-field">
      {typeof value === "boolean" ? <label className="admin-data-toggle"><span>{label}</span><input type="checkbox" checked={value} onChange={(event) => onChange(path, event.target.checked)} /></label>
        : typeof value === "number" ? <label className="admin-node-label">{label}<input type="number" step="any" value={value} onChange={(event) => onChange(path, Number(event.target.value) || 0)} /></label>
        : <label className="admin-node-label">{label}{multiline ? <textarea rows={4} value={String(value ?? "")} onChange={(event) => onChange(path, event.target.value)} /> : <input value={String(value ?? "")} onChange={(event) => onChange(path, event.target.value)} />}</label>}
      {isMediaField(path) && <button type="button" className="admin-secondary-button admin-small admin-node-media" onClick={() => onPickMedia(path)}><ImagePlus size={13} />Choose media</button>}
      {onRemove && <button type="button" className="admin-node-remove" title={`Remove ${label}`} onClick={onRemove}><Trash2 size={13} /></button>}
      {onMove && <span className="admin-node-actions admin-node-leaf-actions"><button type="button" title={`Move ${label} up`} onClick={() => onMove(-1)}><ArrowUp size={13} /></button><button type="button" title={`Move ${label} down`} onClick={() => onMove(1)}><ArrowDown size={13} /></button></span>}
    </div>}
  </div>;
}

export default function StructuredFieldsEditor({
  value, onChange, onValidityChange, onPickMedia, sectionKey, hideDesignField = false,
}: { value: string; onChange: (value: string) => void; onValidityChange: (valid: boolean) => void; onPickMedia: (path: string) => void; sectionKey?: string; hideDesignField?: boolean }) {
  const [selectedSection, setSelectedSection] = useState("");
  const data = useMemo(() => parseObject(value) ?? {}, [value]);
  const pageSections = !sectionKey && data.sections && typeof data.sections === "object" && !Array.isArray(data.sections) ? data.sections as Record<string, unknown> : null;
  const sectionKeys = pageSections ? Object.keys(pageSections) : [];
  const activeSection = sectionKeys.includes(selectedSection) ? selectedSection : sectionKeys[0] ?? "";

  function update(path: PathPart[], nextValue: unknown) {
    const copy = structuredClone(data);
    let cursor: any = copy;
    for (const part of path.slice(0, -1)) cursor = cursor[part as keyof typeof cursor];
    cursor[path.at(-1)! as keyof typeof cursor] = nextValue;
    onChange(JSON.stringify(copy, null, 2));
    onValidityChange(true);
  }
  function pick(path: PathPart[]) { onPickMedia(path.map((part) => typeof part === "number" ? `[${part}]` : part).join(".")); }

  function sectionSummary(section: unknown) {
    if (!section || typeof section !== "object" || Array.isArray(section)) return "Section content";
    const content = section as Record<string, unknown>;
    const heading = [content.heading, content.title, content.name].find((item) => typeof item === "string" && item.trim());
    return typeof heading === "string" ? heading : "Edit the content and media for this section.";
  }

  return <div className="admin-field-editor">
    {sectionKey ? <section className="admin-single-widget-fields"><div className="admin-field-grid">{Object.entries(data).filter(([key]) => !(hideDesignField && key === "design")).map(([key, fieldValue]) => <FieldNode key={key} name={key} path={[key]} value={fieldValue} onChange={update} onPickMedia={pick} />)}</div><details className="admin-json-advanced"><summary>Advanced JSON editor</summary><p className="admin-help">Use this for bulk edits. The object must contain valid JSON.</p><textarea className="admin-json-input" rows={12} spellCheck={false} value={value} aria-invalid={!parseObject(value)} onChange={(event) => { const raw = event.target.value; onChange(raw); onValidityChange(Boolean(parseObject(raw))); }} /></details></section> : sectionKeys.length ? <div className="admin-page-sections">
      <div className="admin-page-section-list" aria-label="Page sections">
        {sectionKeys.map((key, index) => {
          const section = pageSections![key];
          const fields = section && typeof section === "object" && !Array.isArray(section) ? section as Record<string, unknown> : {};
          const isVisible = fields.visible !== false;
          return <div className={`admin-page-section-item${activeSection === key ? " is-active" : ""}`} key={key}>
            <button type="button" className="admin-page-section-select" onClick={() => setSelectedSection(key)}><span className="admin-page-section-number">{String(index + 1).padStart(2, "0")}</span><span><strong>{labelFor(key)}</strong><small>{sectionSummary(section)}</small></span></button>
            {typeof fields.visible === "boolean" && <label className="admin-page-section-visibility" title={`${isVisible ? "Hide" : "Show"} ${labelFor(key)}`}><span>{isVisible ? "Visible" : "Hidden"}</span><input type="checkbox" checked={isVisible} onChange={(event) => update(["sections", key, "visible"], event.target.checked)} /></label>}
          </div>;
        })}
      </div>
      {activeSection && <section className="admin-page-section-edit"><div className="admin-page-section-heading"><div><small>EDIT SECTION</small><h3>{labelFor(activeSection)}</h3><p>{sectionSummary(pageSections![activeSection])}</p></div></div><div className="admin-field-grid"><FieldNode name={activeSection} path={["sections", activeSection]} value={pageSections![activeSection]} onChange={update} onPickMedia={pick} /></div></section>}
      {Object.entries(data).some(([key]) => key !== "sections") && <details className="admin-page-settings"><summary>Page settings and shared content</summary><div className="admin-field-grid">{Object.entries(data).filter(([key]) => key !== "sections").map(([key, fieldValue]) => <FieldNode key={key} name={key} path={[key]} value={fieldValue} onChange={update} onPickMedia={pick} />)}</div></details>}
    </div> : Object.entries(data).length ? <div className="admin-field-grid">{Object.entries(data).map(([key, fieldValue]) => <FieldNode key={key} name={key} path={[key]} value={fieldValue} onChange={update} onPickMedia={pick} onRemove={() => { const next = { ...data }; delete next[key]; onChange(JSON.stringify(next, null, 2)); }} />)}</div>
      : <p className="admin-help">No content fields yet. Add a section or field, or use the advanced editor to paste a complete content object.</p>}
    <details className="admin-json-advanced"><summary>Advanced JSON editor</summary><p className="admin-help">Use this for bulk edits. The object must contain valid JSON.</p><textarea className="admin-json-input" rows={12} spellCheck={false} value={value} aria-invalid={!parseObject(value)} onChange={(event) => { const raw = event.target.value; onChange(raw); onValidityChange(Boolean(parseObject(raw))); }} /></details>
  </div>;
}
