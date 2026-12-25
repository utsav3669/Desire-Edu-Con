"use client";

import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import { ArrowDown, ArrowUp, ExternalLink, GripVertical, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { countries, services } from "@/lib/content";
import { isSafeNavigationHref, normalizeMainNavigation, type MainNavigationItem, type NavigationLink } from "@/lib/cms/navigation";

type NavigationRecord = {
  id: string;
  title: string;
  slug: string | null;
  status: string;
  position: number;
  scheduledAt?: string | null;
  updatedAt?: string;
  data: Record<string, unknown>;
};

type Props = {
  record: NavigationRecord | null;
  loading: boolean;
  saving: boolean;
  publish: (items: MainNavigationItem[]) => Promise<boolean>;
};

type DragSource = { kind: "main"; index: number } | { kind: "child"; parent: number; index: number };

const knownPages: Array<{ label: string; href: string }> = [
  { label: "Home", href: "/" },
  { label: "Study abroad", href: "/study-abroad" },
  { label: "Financial planning", href: "/plan-your-finances" },
  { label: "Courses", href: "/courses" },
  { label: "Universities", href: "/universities" },
  { label: "Student support", href: "/student-support" },
  { label: "Parents", href: "/parents" },
  { label: "About Desire", href: "/about" },
  { label: "Team and offices", href: "/about/team-office" },
  { label: "Services", href: "/services" },
  { label: "Scholarships", href: "/scholarships" },
  { label: "Student stories", href: "/success-stories" },
  { label: "Journal", href: "/blog" },
  { label: "Interview preparation", href: "/interview-preparation" },
  { label: "FAQs", href: "/faqs" },
  { label: "Contact", href: "/contact" },
  { label: "Book an appointment", href: "/appointments" },
  { label: "Prepare for departure", href: "/prepare" },
  { label: "Arrival guides", href: "/arrival" },
  { label: "Privacy policy", href: "/privacy-policy" },
  { label: "Image credits", href: "/image-credits" },
  ...countries.map((country) => ({ label: country.name, href: `/study-abroad/${country.slug}` })),
  ...services.map((service) => ({ label: service.name, href: `/services/${service.slug}` })),
].filter((item, index, all) => all.findIndex((candidate) => candidate.href === item.href) === index);

function cleanItem(value: MainNavigationItem): MainNavigationItem {
  return { ...value, visible: value.visible !== false, children: value.children?.map((child) => ({ ...child, visible: child.visible !== false })) };
}

function NavigationDestination({ link, onChange, disabled = false }: { link: NavigationLink; onChange: (patch: Partial<NavigationLink>) => void; disabled?: boolean }) {
  const isKnown = knownPages.some((page) => page.href === link.href);
  const routeValue = isKnown ? link.href : link.href ? "custom" : "";
  return <div className="admin-navigation-destination">
    <select value={routeValue} disabled={disabled} aria-label={`Select a page for ${link.label || "navigation link"}`} onChange={(event) => onChange({ href: event.target.value === "custom" ? "" : event.target.value })}>
      <option value="">Choose an existing page</option>
      {knownPages.map((page) => <option key={page.href} value={page.href}>{page.label} · {page.href}</option>)}
      <option value="custom">Custom URL</option>
    </select>
    {!isKnown && <input value={link.href} disabled={disabled} onChange={(event) => onChange({ href: event.target.value })} aria-label={`Destination URL for ${link.label || "navigation link"}`} placeholder="/existing-route or https://example.com" />}
  </div>;
}

function MainLinkEditor({ item, index, count, onChange, onMove, onDelete, onMoveToParent, onDragStart, onDrop, onDragOver, dragging, parents }: {
  item: MainNavigationItem;
  index: number;
  count: number;
  onChange: (patch: Partial<MainNavigationItem>) => void;
  onMove: (direction: -1 | 1) => void;
  onDelete: () => void;
  onMoveToParent: (parentIndex: number) => void;
  onDragStart: (event: DragEvent<HTMLElement>) => void;
  onDrop: (event: DragEvent<HTMLElement>) => void;
  onDragOver: (event: DragEvent<HTMLElement>) => void;
  dragging: boolean;
  parents: MainNavigationItem[];
}) {
  const home = index === 0;
  return <article className={`admin-navigation-item ${home ? "is-home" : ""} ${dragging ? "is-dragging" : ""}`} draggable={!home} onDragStart={onDragStart} onDragOver={onDragOver} onDrop={onDrop}>
    <div className="admin-navigation-item-head">
      <span className={`admin-navigation-drag ${home ? "is-locked" : ""}`} aria-label={home ? "Home is pinned" : "Drag to reorder or move into a dropdown"}><GripVertical size={15} /></span>
      <div className="admin-navigation-item-title"><span className="admin-navigation-order">{String(index + 1).padStart(2, "0")}</span><strong>{home ? "Home · pinned first" : "Main navigation item"}</strong></div>
      <div className="admin-navigation-actions">
        <button type="button" className="admin-icon-button" disabled={home || index <= 1} title="Move up" aria-label={`Move ${item.label} up`} onClick={() => onMove(-1)}><ArrowUp size={15} /></button>
        <button type="button" className="admin-icon-button" disabled={home || index === count - 1} title="Move down" aria-label={`Move ${item.label} down`} onClick={() => onMove(1)}><ArrowDown size={15} /></button>
        <button type="button" className="admin-icon-button" disabled={home} title="Remove item" aria-label={`Remove ${item.label}`} onClick={onDelete}><Trash2 size={15} /></button>
      </div>
    </div>
    <div className="admin-navigation-fields">
      <label>Navigation label<input value={home ? "Home" : item.label} disabled={home} onChange={(event) => onChange({ label: event.target.value })} maxLength={100} /></label>
      <label className="admin-navigation-destination-label">Destination<NavigationDestination link={item} disabled={home} onChange={(patch) => onChange(patch)} /></label>
      <label className="admin-navigation-check"><input type="checkbox" checked={item.visible !== false} disabled={home} onChange={(event) => onChange({ visible: event.target.checked })} />Show on website</label>
      {!home && <label className="admin-navigation-check"><input type="checkbox" checked={item.targetBlank === true} onChange={(event) => onChange({ targetBlank: event.target.checked })} />Open in a new tab</label>}
      {!home && <label className="admin-navigation-check"><input type="checkbox" checked={item.cta === true} onChange={(event) => onChange({ cta: event.target.checked })} />Use existing contact button style</label>}
      {!home && <label>Dropdown style<select value={item.panelClass ?? "small-dropdown"} onChange={(event) => onChange({ panelClass: event.target.value as MainNavigationItem["panelClass"] })}><option value="small-dropdown">Standard</option><option value="destination-menu">Destination panel</option></select></label>}
      {!home && <label>Move into dropdown<select value="" onChange={(event) => { const next = Number(event.target.value); if (event.target.value && Number.isInteger(next)) onMoveToParent(next); }}><option value="">Choose a parent menu</option>{parents.map((parent, parentIndex) => parentIndex !== index && parentIndex > 0 ? <option key={parentIndex} value={parentIndex}>{parent.label || `Main item ${parentIndex + 1}`}</option> : null)}</select></label>}
    </div>
  </article>;
}

export default function NavigationManager({ record, loading, saving, publish }: Props) {
  const initialItems = useMemo(() => (record ? normalizeMainNavigation(record.data) ?? [] : []), [record]);
  const [items, setItems] = useState<MainNavigationItem[]>(() => initialItems.map(cleanItem));
  const [dragSource, setDragSource] = useState<DragSource | null>(null);
  const [notice, setNotice] = useState("");
  const dragRef = useRef<DragSource | null>(null);
  useEffect(() => { setItems(initialItems.map(cleanItem)); setNotice(""); }, [initialItems]);

  const initialJson = JSON.stringify(initialItems.map(cleanItem));
  const dirty = JSON.stringify(items) !== initialJson;
  const issues = useMemo(() => {
    const messages: string[] = [];
    if (!items.length || items[0]?.label !== "Home" || items[0]?.href !== "/" || items[0]?.visible === false || items[0]?.children?.length) messages.push("Home stays visible, first, and linked to /.");
    if (items.length > 9) messages.push("The existing header supports up to nine main items. Move more links into dropdowns.");
    const checkLinks = (links: NavigationLink[], title: string) => {
      const seen = new Set<string>();
      for (const link of links) {
        if (link.sectionLabel) continue;
        if (!link.label.trim()) messages.push(`${title}: every link needs a label.`);
        if (!link.href.trim() || !isSafeNavigationHref(link.href)) messages.push(`${title}: choose an existing page or enter a safe URL for each link.`);
        if (seen.has(link.href)) messages.push(`${title}: duplicate destination ${link.href}.`);
        seen.add(link.href);
      }
    };
    checkLinks(items, "Main navigation");
    items.forEach((item) => checkLinks(item.children ?? [], `${item.label || "Dropdown"} dropdown`));
    if (items.slice(1).some((item) => item.label.trim().toLocaleLowerCase() === "home" || item.href === "/")) messages.push("Home can appear only once.");
    return Array.from(new Set(messages));
  }, [items]);

  function updateMain(index: number, patch: Partial<MainNavigationItem>) {
    if (index === 0) return;
    setItems((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item));
  }
  function moveMain(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (index <= 0 || target <= 0 || target >= items.length) return;
    setItems((current) => { const next = [...current]; [next[index], next[target]] = [next[target], next[index]]; return next; });
  }
  function removeMain(index: number) {
    if (index === 0) return;
    const item = items[index];
    if (item.children?.length) {
      setNotice("Move or remove this item's dropdown links before removing its main item.");
      return;
    }
    setItems((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }
  function moveMainUnder(index: number, parentIndex: number) {
    if (index <= 0 || index === parentIndex || parentIndex <= 0) return;
    setItems((current) => {
      const next = [...current];
      const [moving] = next.splice(index, 1);
      const targetParent = next[parentIndex > index ? parentIndex - 1 : parentIndex];
      const { children: movingChildren, cta: _cta, panelClass: _panelClass, ...link } = moving;
      next[parentIndex > index ? parentIndex - 1 : parentIndex] = { ...targetParent, children: [...(targetParent.children ?? []), link, ...(movingChildren ?? [])] };
      return next;
    });
  }
  function moveChildToParent(sourceParent: number, childIndex: number, targetParent: number) {
    if (sourceParent === targetParent || targetParent <= 0 || items[sourceParent]?.children?.[childIndex]?.sectionLabel) return;
    setItems((current) => {
      const next = [...current];
      const source = next[sourceParent];
      const children = [...(source.children ?? [])];
      const [moving] = children.splice(childIndex, 1);
      next[sourceParent] = { ...source, children };
      const target = next[targetParent];
      next[targetParent] = { ...target, children: [...(target.children ?? []), moving] };
      return next;
    });
  }
  function promoteChild(parentIndex: number, childIndex: number) {
    const child = items[parentIndex]?.children?.[childIndex];
    if (!child || child.sectionLabel || items.length >= 9) return;
    setItems((current) => {
      const next = [...current];
      const parent = next[parentIndex];
      const children = [...(parent.children ?? [])];
      const [moving] = children.splice(childIndex, 1);
      next[parentIndex] = { ...parent, children };
      const { sectionLabel: _sectionLabel, ...link } = moving;
      next.splice(1, 0, link);
      return next;
    });
  }
  function moveChild(parentIndex: number, childIndex: number, direction: -1 | 1) {
    const children = items[parentIndex]?.children ?? [];
    const target = childIndex + direction;
    if (target < 0 || target >= children.length) return;
    setItems((current) => current.map((item, itemIndex) => {
      if (itemIndex !== parentIndex) return item;
      const next = [...(item.children ?? [])];
      [next[childIndex], next[target]] = [next[target], next[childIndex]];
      return { ...item, children: next };
    }));
  }
  function addChild(parentIndex: number) {
    if (parentIndex === 0) return;
    setItems((current) => current.map((item, itemIndex) => itemIndex === parentIndex ? { ...item, children: [...(item.children ?? []), { label: "New dropdown link", href: "", visible: true }] } : item));
  }
  function updateChild(parentIndex: number, childIndex: number, patch: Partial<NavigationLink>) {
    setItems((current) => current.map((item, itemIndex) => itemIndex === parentIndex ? { ...item, children: (item.children ?? []).map((child, index) => index === childIndex ? { ...child, ...patch } : child) } : item));
  }
  function removeChild(parentIndex: number, childIndex: number) {
    setItems((current) => current.map((item, itemIndex) => itemIndex === parentIndex ? { ...item, children: (item.children ?? []).filter((_, index) => index !== childIndex) } : item));
  }

  function beginDrag(source: DragSource, event: DragEvent<HTMLElement>) {
    dragRef.current = source;
    setDragSource(source);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", source.kind === "main" ? `main:${source.index}` : `child:${source.parent}:${source.index}`);
  }
  function finishDrag() { dragRef.current = null; setDragSource(null); }
  function dropOnMain(targetIndex: number, event: DragEvent<HTMLElement>) {
    event.preventDefault();
    const source = dragRef.current;
    if (!source) return;
    if (source.kind === "main") {
      if (source.index === 0 || targetIndex === 0 || source.index === targetIndex) return finishDrag();
      setItems((current) => { const next = [...current]; const [moving] = next.splice(source.index, 1); next.splice(targetIndex > source.index ? targetIndex - 1 : targetIndex, 0, moving); return next; });
    } else {
      const child = items[source.parent]?.children?.[source.index];
      if (child && !child.sectionLabel && targetIndex > 0 && items.length < 9) {
        setItems((current) => {
          const next = [...current];
          const parent = next[source.parent];
          const children = [...(parent.children ?? [])];
          const [moving] = children.splice(source.index, 1);
          next[source.parent] = { ...parent, children };
          const { sectionLabel: _sectionLabel, ...link } = moving;
          next.splice(Math.min(targetIndex, next.length), 0, link);
          return next;
        });
      }
    }
    finishDrag();
  }
  function dropInParent(targetParent: number, targetChild: number | null, event: DragEvent<HTMLElement>) {
    event.preventDefault();
    const source = dragRef.current;
    if (!source || targetParent <= 0) return finishDrag();
    setItems((current) => {
      const next = [...current];
      let moving: NavigationLink | null = null;
      let movingChildren: NavigationLink[] = [];
      let insertion = targetChild ?? (next[targetParent].children?.length ?? 0);
      if (source.kind === "main") {
        if (source.index === 0 || source.index === targetParent) return current;
        const [mainItem] = next.splice(source.index, 1);
        movingChildren = mainItem.children ?? [];
        moving = { label: mainItem.label, href: mainItem.href, visible: mainItem.visible, targetBlank: mainItem.targetBlank, prefix: mainItem.prefix, all: mainItem.all };
        if (source.index < targetParent) targetParent -= 1;
      } else {
        const sourceParent = next[source.parent];
        const sourceChildren = [...(sourceParent.children ?? [])];
        const [sourceChild] = sourceChildren.splice(source.index, 1);
        if (!sourceChild || sourceChild.sectionLabel) return current;
        next[source.parent] = { ...sourceParent, children: sourceChildren };
        moving = sourceChild;
        if (source.parent === targetParent && source.index < insertion) insertion -= 1;
      }
      if (!moving) return current;
      const target = next[targetParent];
      const targetChildren = [...(target.children ?? [])];
      targetChildren.splice(Math.max(0, Math.min(insertion, targetChildren.length)), 0, moving, ...movingChildren);
      next[targetParent] = { ...target, children: targetChildren };
      return next;
    });
    finishDrag();
  }

  async function handlePublish() {
    setNotice("");
    if (!record) return;
    if (issues.length) { setNotice(issues[0]); return; }
    await publish(items.map(cleanItem));
  }

  if (loading) return <div className="admin-content"><div className="admin-loading-row"><span className="admin-spinner" />Loading main navigation…</div></div>;
  if (!record) return <div className="admin-content"><div className="admin-page-heading"><div><small>WEBSITE / NAVIGATION</small><h1>Navigation Management</h1><p>The existing main navigation record could not be found. No replacement was created.</p></div></div><div className="admin-alert" role="alert">The main menu record is missing. Restore the existing `navigation` record with slug `main` before publishing menu changes.</div></div>;

  return <div className="admin-content admin-navigation-manager">
    <div className="admin-page-heading admin-navigation-page-heading"><div><small>WEBSITE / NAVIGATION</small><h1>Navigation Management</h1><p>Manage the public header using the existing navigation CMS record. Changes go live when published.</p></div><div className="admin-navigation-publish"><a className="admin-secondary-button" href="/" target="_blank" rel="noreferrer"><ExternalLink size={14} />Preview website</a><button className="admin-secondary-button" disabled={!dirty || saving} onClick={() => setItems(initialItems.map(cleanItem))}><RotateCcw size={14} />Discard changes</button><button className="admin-primary-button" disabled={!dirty || issues.length > 0 || saving} onClick={() => void handlePublish()}><Save size={14} />{saving ? "Publishing…" : "Publish navigation"}</button></div></div>
    <div className="admin-module-summary"><span><strong>{items.length}</strong> main items</span><span><strong>{items.reduce((total, item) => total + (item.children?.filter((child) => !child.sectionLabel).length ?? 0), 0)}</strong> dropdown links</span><span className="admin-summary-note">Published record · Last updated {record.updatedAt ? new Date(record.updatedAt).toLocaleString() : "not available"}</span></div>
    <div className="admin-navigation-notice"><strong>Home is protected.</strong> It stays visible, first, and linked to <code>/</code>. Drag items to reorder them or drop a main item onto another menu to make it a dropdown link. This header supports one dropdown level and up to nine main items.</div>
    {notice && <div className="admin-alert" role="alert">{notice}</div>}
    {issues.length > 0 && <div className="admin-alert" role="alert">{issues[0]}</div>}
    <section className="admin-navigation-list" aria-label="Main navigation items">
      {items.map((item, index) => <div className="admin-navigation-dropzone" key={`${index}:${item.href}:${item.label}`} onDragOver={(event) => event.preventDefault()} onDrop={(event) => dropOnMain(index, event)}>
        <MainLinkEditor item={item} index={index} count={items.length} parents={items} dragging={dragSource?.kind === "main" && dragSource.index === index} onChange={(patch) => updateMain(index, patch)} onMove={(direction) => moveMain(index, direction)} onDelete={() => removeMain(index)} onMoveToParent={(parent) => moveMainUnder(index, parent)} onDragStart={(event) => beginDrag({ kind: "main", index }, event)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => dropOnMain(index, event)} />
        {index > 0 && <div className="admin-navigation-dropdown-area" onDragOver={(event) => event.preventDefault()} onDrop={(event) => dropInParent(index, null, event)}>
          <div className="admin-navigation-dropdown-heading"><span><strong>Dropdown links</strong><small>Links shown beneath {item.label || "this menu"}</small></span><button type="button" className="admin-secondary-button admin-small" onClick={() => addChild(index)}><Plus size={14} />Add dropdown link</button></div>
          {(item.children ?? []).map((child, childIndex) => <article key={`${childIndex}:${child.href}:${child.label}`} className={`admin-navigation-child ${dragSource?.kind === "child" && dragSource.parent === index && dragSource.index === childIndex ? "is-dragging" : ""}`} draggable onDragStart={(event) => beginDrag({ kind: "child", parent: index, index: childIndex }, event)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => dropInParent(index, childIndex, event)}>
            <span className="admin-navigation-drag" aria-label="Drag to reorder or move between menus"><GripVertical size={14} /></span>
            <div className="admin-navigation-child-fields">
              <label>{child.sectionLabel ? "Dropdown heading" : "Link label"}<input value={child.label} onChange={(event) => updateChild(index, childIndex, { label: event.target.value, ...(child.sectionLabel ? { sectionLabel: true } : {}) })} maxLength={100} /></label>
              {!child.sectionLabel && <><label>Destination<NavigationDestination link={child} onChange={(patch) => updateChild(index, childIndex, patch)} /></label><label className="admin-navigation-check"><input type="checkbox" checked={child.visible !== false} onChange={(event) => updateChild(index, childIndex, { visible: event.target.checked })} />Show on website</label><label className="admin-navigation-check"><input type="checkbox" checked={child.targetBlank === true} onChange={(event) => updateChild(index, childIndex, { targetBlank: event.target.checked })} />Open in a new tab</label></>}
              {!child.sectionLabel && <label>Parent menu<select value={index} onChange={(event) => { const next = Number(event.target.value); if (next === -1) promoteChild(index, childIndex); else if (Number.isInteger(next)) moveChildToParent(index, childIndex, next); }}><option value={index}>{item.label}</option>{items.map((parent, parentIndex) => parentIndex > 0 && parentIndex !== index ? <option key={parentIndex} value={parentIndex}>{parent.label || `Main item ${parentIndex + 1}`}</option> : null)}<option value={-1}>Main navigation</option></select></label>}
            </div>
            <div className="admin-navigation-actions"><button type="button" className="admin-icon-button" title="Move up" aria-label={`Move ${child.label} up`} disabled={childIndex === 0} onClick={() => moveChild(index, childIndex, -1)}><ArrowUp size={14} /></button><button type="button" className="admin-icon-button" title="Move down" aria-label={`Move ${child.label} down`} disabled={childIndex === (item.children?.length ?? 0) - 1} onClick={() => moveChild(index, childIndex, 1)}><ArrowDown size={14} /></button>{!child.sectionLabel && <button type="button" className="admin-secondary-button admin-small" disabled={items.length >= 9} onClick={() => promoteChild(index, childIndex)}>Move to main</button>}<button type="button" className="admin-icon-button" title="Remove dropdown link" aria-label={`Remove ${child.label}`} onClick={() => removeChild(index, childIndex)}><Trash2 size={14} /></button></div>
          </article>)}
          {!item.children?.length && <p className="admin-navigation-empty">Drop a main item here or add a dropdown link.</p>}
        </div>}
      </div>)}
    </section>
    <button type="button" className="admin-secondary-button admin-navigation-add-main" disabled={items.length >= 9} onClick={() => setItems((current) => [...current, { label: "New main item", href: "", visible: true }])}><Plus size={15} />Add main navigation item</button>
  </div>;
}
