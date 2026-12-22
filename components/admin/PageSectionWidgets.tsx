import { ArrowDown, ArrowUp, BookOpen, CircleHelp, FileText, Film, Grid2X2, Image as ImageIcon, Map, MessageSquareQuote, Play, Sparkles } from "lucide-react";

export type SectionWidget = { key: string; value: Record<string, unknown> };

function prettyLabel(value: string) {
  return value.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").replace(/^./, (letter) => letter.toUpperCase());
}

function kindFor(key: string) {
  const value = key.toLowerCase();
  if (value.includes("video")) return { label: "Video", icon: Film };
  if (value.includes("map") || value.includes("office")) return { label: "Map and locations", icon: Map };
  if (value.includes("testimonial") || value.includes("story")) return { label: "Student stories", icon: MessageSquareQuote };
  if (value.includes("faq") || value.includes("question")) return { label: "FAQs", icon: CircleHelp };
  if (value.includes("gallery") || value.includes("image") || value.includes("banner")) return { label: "Image section", icon: ImageIcon };
  if (value.includes("services") || value.includes("universit") || value.includes("destination") || value.includes("directory")) return { label: "Cards and listings", icon: Grid2X2 };
  if (value.includes("blog") || value.includes("journal") || value.includes("article")) return { label: "Blog listing", icon: BookOpen };
  if (value.includes("cta") || value.includes("calltoaction")) return { label: "Call to action", icon: Sparkles };
  if (value.includes("media")) return { label: "Media", icon: Play };
  return { label: "Text and content", icon: FileText };
}

function previewText(value: Record<string, unknown>) {
  const content = [value.heading, value.title, value.name, value.description, value.copy].find((item) => typeof item === "string" && item.trim());
  return typeof content === "string" ? content : "Existing page content and fields";
}

function previewImage(value: Record<string, unknown>) {
  for (const key of ["image", "photo", "poster", "thumbnail", "backgroundImage"]) {
    const item = value[key];
    if (typeof item === "string" && (item.startsWith("/") || item.startsWith("https://"))) return item;
  }
  return null;
}

export default function PageSectionWidgets({
  title, description, widgets, onEdit, onToggle, onMove, reorderableKeys,
}: {
  title: string;
  description: string;
  widgets: SectionWidget[];
  onEdit: (key: string) => void;
  onToggle: (key: string, visible: boolean) => void;
  onMove: (key: string, direction: -1 | 1) => void;
  reorderableKeys?: string[];
}) {
  const sortableKeys = reorderableKeys ?? widgets.map((widget) => widget.key);
  return <section className="admin-widget-section">
    <header className="admin-widget-section-heading"><div><small>PAGE SECTIONS</small><h2>{title}</h2><p>{description}</p></div><span>{widgets.length} widgets</span></header>
    {widgets.length ? <div className="admin-widget-grid">{widgets.map((widget) => {
      const kind = kindFor(widget.key);
      const Icon = kind.icon;
      const visible = widget.value.visible !== false;
      const image = previewImage(widget.value);
      const sortableIndex = sortableKeys.indexOf(widget.key);
      return <article className={`admin-widget-card${visible ? "" : " is-hidden"}`} key={widget.key}>
        <div className="admin-widget-preview">{image ? <img src={image} alt="" loading="lazy" /> : <span className="admin-widget-preview-icon"><Icon size={23} /></span>}<span className="admin-widget-kind"><Icon size={12} />{kind.label}</span></div>
        <div className="admin-widget-copy"><div className="admin-widget-title-row"><h3>{prettyLabel(widget.key)}</h3><span className={`admin-widget-status ${visible ? "is-visible" : "is-hidden"}`}>{visible ? "Visible" : "Hidden"}</span></div><p>{previewText(widget.value)}</p></div>
        <div className="admin-widget-actions">{sortableIndex >= 0 && <div className="admin-widget-reorder"><button type="button" disabled={sortableIndex === 0} aria-label={`Move ${prettyLabel(widget.key)} up`} title="Move up" onClick={() => onMove(widget.key, -1)}><ArrowUp size={15} /></button><button type="button" disabled={sortableIndex === sortableKeys.length - 1} aria-label={`Move ${prettyLabel(widget.key)} down`} title="Move down" onClick={() => onMove(widget.key, 1)}><ArrowDown size={15} /></button></div>}<label className="admin-widget-visibility"><input type="checkbox" checked={visible} onChange={(event) => onToggle(widget.key, event.target.checked)} /><span>{visible ? "Shown on website" : "Hidden from website"}</span></label><button className="admin-secondary-button admin-small" type="button" onClick={() => onEdit(widget.key)}>Edit section</button></div>
      </article>;
    })}</div> : <div className="admin-card"><p className="admin-help">No sections are configured for this page yet.</p></div>}
  </section>;
}
