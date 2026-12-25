"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { upload } from "@vercel/blob/client";
import { Activity, ArrowUpRight, BookOpen, Building2, Check, ChevronDown, ChevronRight, Clock3, Compass, Copy, FileImage, FileText, Globe2, ImagePlus, LayoutDashboard, Library, ListOrdered, LockKeyhole, LogOut, Mail, Menu, MessageCircle, Newspaper, Plus, Search, Settings2, Shield, Sparkles, Trash2, Upload, Users, Video, X } from "lucide-react";
import { cmsCollections, mediaCategories, type CmsCollection } from "@/lib/cms/collections";
import { fetchWithTimeout } from "@/lib/fetch-with-timeout";
import StructuredFieldsEditor from "@/components/admin/StructuredFieldsEditor";
import HomepageServicesStyleControls from "@/components/admin/HomepageServicesStyleControls";
import PageSectionWidgets, { type SectionWidget } from "@/components/admin/PageSectionWidgets";
import NavigationManager from "@/components/admin/NavigationManager";
import { homepageDisplayOrder, homepageSectionDefaults, mergeHomepageSections } from "@/lib/cms/homepage-sections";
import { aboutSectionDefaults, mergeAboutSections } from "@/lib/cms/about-sections";
import { mergeRoutePageSections, routePageSectionDefaults } from "@/lib/cms/route-page-sections";
import { normalizeMainNavigation, type MainNavigationItem } from "@/lib/cms/navigation";

type RecordItem = { id: string; title: string; slug: string | null; status: string; position: number; scheduledAt?: string | null; data: Record<string, unknown>; updatedAt?: string };
type MediaItem = { id: string; publicPath: string; filename: string; title: string; url: string; storage: string; category: string; mimeType: string; fileSize: number; width: number | null; height: number | null; altText: string; caption: string; description: string; creator: string; sourceUrl: string; license: string; licenseUrl: string; usage: string[]; createdAt: string };
type UserItem = { email: string; name: string; role: "super_admin" | "admin" | "editor"; permissions: string[]; active: boolean };
type DashboardStats = { totals: Record<string, number>; counts: Record<string, { total: number; published: number; draft: number }>; activity: Array<{ id: string; actor: string; action: string; summary: string; date: string }>; recentlyUpdated: Array<{ id: string; collection: string; title: string; status: string; date: string }> };
type ActiveSection = { key: string; collectionKey: string; parent: RecordItem };

async function json<T>(response: Response): Promise<T> {
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "The request could not be completed.");
  return result as T;
}
const prettyDate = (value?: string) => value ? new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "Not updated";
const sizeLabel = (size: number) => size ? size < 1_048_576 ? `${Math.round(size / 1024)} KB` : `${(size / 1_048_576).toFixed(1)} MB` : "—";
const pagePreviewPaths: Record<string, string> = { "team-office": "/about/team-office" };
const cards = [["publishedPages", "Published pages"], ["draftPages", "Draft pages"], ["blogArticles", "Journal articles"], ["destinations", "Destinations"], ["universities", "Universities"], ["courses", "Courses"], ["scholarships", "Scholarships"], ["teamMembers", "Team members"], ["testimonials", "Testimonials"], ["pendingEnquiries", "New enquiries"], ["pendingAppointments", "Appointment requests"], ["mediaFiles", "Media files"]];
const adminPages = [
  ["homepage", "Homepage"], ["about", "About"], ["services", "Services"], ["destinations", "Destinations"],
  ["universities", "Universities"], ["courses", "Courses"], ["scholarships", "Scholarships"], ["team", "Team"],
  ["testimonials", "Testimonials"], ["blogPosts", "Blogs"], ["contact", "Contact"], ["enquiries", "Enquiries"],
  ["appointments", "Appointments"], ["navigation", "Navigation Management"], ["mediaLibrary", "Media Library"], ["footerSettings", "Footer Settings"], ["websiteSettings", "Website Settings"],
] as const;
const routeTargets: Record<string, string[]> = {
  services: ["services", "service-detail"], destinations: ["study-abroad", "destination-detail", "destination-guide-detail"],
  universities: ["universities", "university-detail"], courses: ["courses", "course-detail"], scholarships: ["scholarships"],
  team: ["team-office"], testimonials: ["success-stories"], blogPosts: ["blog", "blog-detail"], contact: ["contact"], appointments: ["appointments"],
  financialGuides: ["plan-your-finances", "finance-guide-detail"], studentSupport: ["student-support", "prepare", "arrival"],
  parentGuides: ["parents"], interviewQuestions: ["interview-preparation"], faqs: ["faqs"], privacyPolicy: ["privacy-policy"],
  imageCredits: ["image-credits"], pages: Object.keys(routePageSectionDefaults),
};
const websiteSettingsCollections = ["pages", "financialGuides", "studentSupport", "parentGuides", "interviewQuestions", "faqs", "blogCategories", "imageCredits", "privacyPolicy", "seoSettings", "branches"];
const homepageWidgetKeys = ["hero", "introduction", "whyDesire", "parents", "services", "process", "destinations", "universities", "testimonials", "journal", "offices", "globalDestinations"];
const homepageOrderKeys = homepageDisplayOrder;
const reorderableRouteSlugs = ["services", "study-abroad", "universities", "courses", "scholarships", "team-office", "success-stories", "blog", "contact", "appointments", "plan-your-finances", "student-support", "parents", "prepare", "arrival", "faqs", "image-credits", "privacy-policy"];

function pageRootForView(key: string) {
  if (key === "homepage" || key === "about") return { collectionKey: key, slug: key };
  const targets = routeTargets[key];
  return targets?.length ? { collectionKey: "pages", slug: targets[0] } : null;
}

export default function AdminConsole() {
  const [user, setUser] = useState<UserItem | null>(null);
  const [csrf, setCsrf] = useState("");
  const [checking, setChecking] = useState(true);
  const [view, setView] = useState("dashboard");
  const [settingsContext, setSettingsContext] = useState<"website" | "footer">("website");
  const [navOpen, setNavOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [resetHelp, setResetHelp] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [recordSearch, setRecordSearch] = useState("");
  const [recordStatus, setRecordStatus] = useState("all");
  const [sort, setSort] = useState("updated");
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<RecordItem | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [sectionTarget, setSectionTarget] = useState("study-abroad");
  const [sectionRecord, setSectionRecord] = useState<RecordItem | null>(null);
  const [sectionLoading, setSectionLoading] = useState(false);
  const [activeSection, setActiveSection] = useState<ActiveSection | null>(null);
  const [sectionDraftData, setSectionDraftData] = useState("{}");
  const [sectionStructuredValid, setSectionStructuredValid] = useState(true);
  const [sectionSaving, setSectionSaving] = useState(false);
  const [navigationSaving, setNavigationSaving] = useState(false);
  const [sectionRefresh, setSectionRefresh] = useState(0);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftSlug, setDraftSlug] = useState("");
  const [draftStatus, setDraftStatus] = useState("draft");
  const [draftPosition, setDraftPosition] = useState("0");
  const [draftDate, setDraftDate] = useState("");
  const [draftData, setDraftData] = useState("{}");
  const [structuredValid, setStructuredValid] = useState(true);
  const [mediaKey, setMediaKey] = useState("image");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [mediaTotal, setMediaTotal] = useState(0);
  const [mediaSearch, setMediaSearch] = useState("");
  const [mediaCategory, setMediaCategory] = useState("all");
  const [mediaType, setMediaType] = useState("all");
  const [mediaSort, setMediaSort] = useState("date");
  const [mediaView, setMediaView] = useState<"grid" | "list">("grid");
  const [mediaOffset, setMediaOffset] = useState(0);
  const mediaOffsetRef = useRef(0);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaError, setMediaError] = useState("");
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [mediaEditor, setMediaEditor] = useState<MediaItem | null>(null);
  const [mediaDraft, setMediaDraft] = useState<Partial<MediaItem>>({});
  const [uploading, setUploading] = useState(false);
  const [uploadCategory, setUploadCategory] = useState("Other");
  const [uploadAlt, setUploadAlt] = useState("");
  const [users, setUsers] = useState<UserItem[]>([]);
  const [userModal, setUserModal] = useState(false);
  const [userDraft, setUserDraft] = useState({ email: "", name: "", role: "editor", password: "", permissions: [] as string[] });
  const [historyItem, setHistoryItem] = useState<RecordItem | null>(null);
  const [history, setHistory] = useState<Array<{ id: string; current: RecordItem; actor: string; date: string }>>([]);

  const collection = useMemo(() => cmsCollections.find((item) => item.key === view) ?? null, [view]);
  const sectionRoot = useMemo(() => {
    const direct = pageRootForView(view);
    if (view === "pages") return { collectionKey: "pages", slug: sectionTarget };
    if (direct && view !== "homepage" && view !== "about" && routeTargets[view]?.includes(sectionTarget)) return { ...direct, slug: sectionTarget };
    return direct;
  }, [view, sectionTarget]);
  const sectionDefaults = sectionRoot?.slug === "homepage" ? homepageSectionDefaults : sectionRoot?.slug === "about" ? aboutSectionDefaults : sectionRoot ? routePageSectionDefaults[sectionRoot.slug] : undefined;
  const sectionWidgets = useMemo<SectionWidget[]>(() => {
    if (!sectionRecord?.data.sections || typeof sectionRecord.data.sections !== "object" || Array.isArray(sectionRecord.data.sections)) return [];
    const sections = sectionRecord.data.sections as Record<string, unknown>;
    const allowedKeys = sectionRoot?.slug === "homepage" ? homepageWidgetKeys : Object.keys(sections);
    const savedOrder = Array.isArray(sectionRecord.data.sectionOrder) ? sectionRecord.data.sectionOrder.filter((key): key is string => typeof key === "string") : [];
    const keys = [...savedOrder.filter((key) => allowedKeys.includes(key)), ...allowedKeys].filter((key, index, list) => list.indexOf(key) === index).filter((key) => key in sections);
    return keys.flatMap((key) => {
      const value = sections[key];
      return value && typeof value === "object" && !Array.isArray(value) ? [{ key, value: value as Record<string, unknown> }] : [];
    });
  }, [sectionRecord, sectionRoot]);
  const previewSlug = draftSlug.trim().replace(/^\/+|\/+$/g, "");
  const isDetailTemplate = Boolean(routePageSectionDefaults[previewSlug] && previewSlug.endsWith("-detail"));
  const previewPath = collection?.key === "homepage" ? "/" : collection?.key === "about" ? "/about" : collection?.key === "pages" && previewSlug && !isDetailTemplate ? pagePreviewPaths[previewSlug] ?? `/${previewSlug}` : "";
  const headers = useCallback(() => ({ "x-cms-csrf": csrf }), [csrf]);
  const message = (text: string) => { setToast(text); window.setTimeout(() => setToast(""), 3000); };

  useEffect(() => {
    let active = true;
    fetchWithTimeout("/api/admin/session", { cache: "no-store" }).then(async (response) => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (active && response.status !== 401) setError(data.error || "Admin session status could not be checked.");
        return;
      }
      if (active) { setUser(data.user); setCsrf(data.csrf); }
    }).catch((e) => { if (active) setError(e instanceof Error ? e.message : "The admin session could not be checked."); }).finally(() => active && setChecking(false));
    return () => { active = false; };
  }, []);

  const loadStats = useCallback(async () => {
    if (!user) return;
    try { setStats(await json<DashboardStats>(await fetchWithTimeout("/api/cms/stats", { cache: "no-store" }))); }
    catch (e) { setError(e instanceof Error ? e.message : "Dashboard data could not be loaded."); }
  }, [user]);

  const loadRecords = useCallback(async (key = view) => {
    if (!csrf || !cmsCollections.some((item) => item.key === key)) return;
    setLoading(true); setError("");
    try {
      const params = new URLSearchParams({ q: recordSearch, status: recordStatus, sort, limit: "100" });
      const result = await json<{ records: RecordItem[] }>(await fetchWithTimeout(`/api/cms/${key}?${params}`, { cache: "no-store" }));
      let nextRecords = result.records;
      if (key === "pages") {
        const existing = new Set(result.records.map((item) => item.slug));
        const query = recordSearch.trim().toLowerCase();
        const virtualPages: RecordItem[] = Object.entries(routePageSectionDefaults).flatMap(([slug, sections], index) => {
          const title = slug.split("-").map((part) => part[0]?.toUpperCase() + part.slice(1)).join(" ");
          if (existing.has(slug) || (recordStatus !== "all" && recordStatus !== "published") || (query && !`${title} ${slug}`.toLowerCase().includes(query))) return [];
          return [{ id: `default:${slug}`, title, slug, status: "published", position: index, data: { sections } }];
        });
        nextRecords = [...result.records, ...virtualPages].sort((a, b) => a.position - b.position || a.title.localeCompare(b.title));
      }
      setRecords(nextRecords);
    } catch (e) { setError(e instanceof Error ? e.message : "Records could not be loaded."); }
    finally { setLoading(false); }
  }, [csrf, recordSearch, recordStatus, sort, view]);

  const loadMedia = useCallback(async (reset = true) => {
    if (!csrf) return;
    setMediaLoading(true); setError(""); setMediaError(""); const offset = reset ? 0 : mediaOffsetRef.current;
    try {
      const params = new URLSearchParams({ q: mediaSearch, category: mediaCategory, type: mediaType, sort: mediaSort === "alpha" ? "alphabetical" : "date", limit: "60", offset: String(offset) });
      const result = await json<{ records: MediaItem[]; total: number }>(await fetchWithTimeout(`/api/cms/media?${params}`, { cache: "no-store" }));
      setMedia((current) => reset ? result.records : [...current, ...result.records]); setMediaTotal(result.total); setMediaOffset(offset + result.records.length); mediaOffsetRef.current = offset + result.records.length;
    } catch (e) { const message = e instanceof Error ? e.message : "Media could not be loaded."; setError(message); setMediaError(message); }
    finally { setMediaLoading(false); }
  }, [csrf, mediaCategory, mediaSearch, mediaSort, mediaType]);

  const loadUsers = useCallback(async () => {
    try { const result = await json<{ users: UserItem[] }>(await fetchWithTimeout("/api/admin/users", { cache: "no-store" })); setUsers(result.users); }
    catch (e) { setError(e instanceof Error ? e.message : "Users could not be loaded."); }
  }, []);

  useEffect(() => { if (user) void loadStats(); }, [user, loadStats]);
  useEffect(() => { if (collection && user) void loadRecords(collection.key); }, [collection, user, loadRecords]);
  useEffect(() => { if (view === "mediaLibrary" && user) void loadMedia(); }, [view, user, loadMedia]);
  useEffect(() => { if (pickerOpen && user && csrf) void loadMedia(); }, [pickerOpen, user, csrf, loadMedia]);
  useEffect(() => { if (view === "users" && user?.role === "super_admin") void loadUsers(); }, [view, user, loadUsers]);
  useEffect(() => {
    if (!user || !csrf || !sectionRoot || !sectionDefaults) { setSectionRecord(null); return; }
    let active = true;
    setSectionLoading(true);
    const query = new URLSearchParams({ status: "all", sort: "position", limit: "100" });
    fetchWithTimeout(`/api/cms/${sectionRoot.collectionKey}?${query}`, { cache: "no-store" }).then((response) => json<{ records: RecordItem[] }>(response)).then(({ records: result }) => {
      if (!active) return;
      const found = result.find((record) => record.slug === sectionRoot.slug);
      const title = sectionRoot.slug.split("-").map((part) => part[0]?.toUpperCase() + part.slice(1)).join(" ");
      const defaultSections = sectionRoot.slug === "homepage" ? mergeHomepageSections(found?.data.sections) : sectionRoot.slug === "about" ? mergeAboutSections(found?.data.sections) : mergeRoutePageSections(sectionRoot.slug, found?.data.sections);
      setSectionRecord(found ? { ...found, data: { ...found.data, sections: defaultSections } } : { id: `default:${sectionRoot.collectionKey}:${sectionRoot.slug}`, title, slug: sectionRoot.slug, status: "published", position: 0, data: { sections: defaultSections } });
    }).catch((e) => { if (active) setError(e instanceof Error ? e.message : "Page sections could not be loaded."); }).finally(() => active && setSectionLoading(false));
    return () => { active = false; };
  }, [csrf, sectionDefaults, sectionRoot, sectionRefresh, user]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    try { const data = await json<{ user: UserItem; csrf: string }>(await fetchWithTimeout("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password, remember }) })); setUser(data.user); setCsrf(data.csrf); setPassword(""); message("Signed in successfully."); }
    catch (e) { setError(e instanceof Error ? e.message : "Sign-in failed."); }
  }
  async function signOut() {
    try { await fetchWithTimeout("/api/admin/logout", { method: "POST", headers: headers() }); } catch {}
    setUser(null); setCsrf(""); setStats(null); setView("dashboard");
  }
  function navigate(key: string) { if (key === "footerSettings" || key === "siteSettings") setSettingsContext("footer"); else if (key === "navigation" || key === "websiteSettings" || websiteSettingsCollections.includes(key)) setSettingsContext("website"); setView(key); setNavOpen(false); setError(""); setActiveSection(null); setEditorOpen(false); setSectionTarget(routeTargets[key]?.[0] ?? (key === "pages" ? routeTargets.pages[0] : "study-abroad")); }
  function navigateSettings(key: string, area: "website" | "footer") { setSettingsContext(area); setView(key); setNavOpen(false); setError(""); setSectionTarget(routeTargets[key]?.[0] ?? routeTargets.pages[0]); }
  function newRecord() {
    setEditing(null); setDraftTitle(""); setDraftSlug(""); setDraftStatus("draft"); setDraftPosition(String(records.length)); setDraftDate("");
    const initialData = collection?.key === "homepage" ? { sections: homepageSectionDefaults } : collection?.key === "about" ? { sections: aboutSectionDefaults } : {};
    setDraftData(JSON.stringify(initialData, null, 2));
    setStructuredValid(true); setEditorOpen(true);
  }
  function editRecord(item: RecordItem) {
    setEditing(item); setDraftTitle(item.title); setDraftSlug(item.slug ?? ""); setDraftStatus(item.status); setDraftPosition(String(item.position)); setDraftDate(item.scheduledAt ? new Date(item.scheduledAt).toISOString().slice(0, 16) : "");
    const data = item.data ?? {};
    const editorData = collection?.key === "homepage" ? { ...data, sections: mergeHomepageSections(data.sections) } : collection?.key === "about" ? { ...data, sections: mergeAboutSections(data.sections) } : collection?.key === "pages" && item.slug && routePageSectionDefaults[item.slug] ? { ...data, sections: mergeRoutePageSections(item.slug, data.sections) } : collection?.key === "navigation" && item.slug === "main" ? { ...data, navigationVersion: 2, items: normalizeMainNavigation(data) ?? [] } : data;
    setDraftData(JSON.stringify(editorData, null, 2)); setStructuredValid(true); setEditorOpen(true);
  }

  function editSection(key: string) {
    if (!sectionRecord || !sectionRoot) return;
    const sections = sectionRecord.data.sections && typeof sectionRecord.data.sections === "object" && !Array.isArray(sectionRecord.data.sections) ? sectionRecord.data.sections as Record<string, unknown> : {};
    setActiveSection({ key, collectionKey: sectionRoot.collectionKey, parent: sectionRecord });
    setSectionDraftData(JSON.stringify(sections[key] ?? {}, null, 2));
    setSectionStructuredValid(true);
    setError("");
  }

  async function persistSectionRecord(nextData: Record<string, unknown>, successMessage: string, nextStatus?: string) {
    if (!sectionRecord || !sectionRoot) return false;
    const parent = sectionRecord;
    const status = nextStatus ?? parent.status;
    const body = { title: parent.title, slug: parent.slug, status, position: parent.position, scheduledAt: parent.scheduledAt ?? null, data: nextData };
    const persistExisting = !parent.id.startsWith("default:");
    try {
      await json(await fetchWithTimeout(persistExisting ? `/api/cms/${sectionRoot.collectionKey}/${parent.id}` : `/api/cms/${sectionRoot.collectionKey}`, { method: persistExisting ? "PATCH" : "POST", headers: { "content-type": "application/json", ...headers() }, body: JSON.stringify(body) }));
      if (sectionRoot.collectionKey === view) await loadRecords(view);
      setSectionRefresh((current) => current + 1);
      message(successMessage);
      return true;
    } catch (e) { setError(e instanceof Error ? e.message : "Section could not be saved."); return false; }
  }

  async function commitSection(publish = false) {
    if (!activeSection || !sectionRecord) return;
    if (!sectionStructuredValid) { setError("Finish or correct the section fields before saving."); return; }
    let nextSection: Record<string, unknown>;
    try { const parsed = JSON.parse(sectionDraftData); if (!parsed || Array.isArray(parsed) || typeof parsed !== "object") throw new Error(); nextSection = parsed; }
    catch { setError("Section content must be a JSON object."); return; }
    const currentSections = sectionRecord.data.sections && typeof sectionRecord.data.sections === "object" && !Array.isArray(sectionRecord.data.sections) ? sectionRecord.data.sections as Record<string, unknown> : {};
    setSectionSaving(true); setError("");
    const saved = await persistSectionRecord({ ...sectionRecord.data, sections: { ...currentSections, [activeSection.key]: nextSection } }, publish ? "Section published." : "Section changes saved.", publish ? "published" : undefined);
    setSectionSaving(false);
    if (saved) setActiveSection(null);
  }

  async function saveSection(event: FormEvent<HTMLFormElement>) { event.preventDefault(); await commitSection(false); }

  function setEditorSectionVisibility(visible: boolean) {
    try { const current = JSON.parse(sectionDraftData); if (!current || Array.isArray(current) || typeof current !== "object") return; setSectionDraftData(JSON.stringify({ ...current, visible }, null, 2)); }
    catch { setSectionStructuredValid(false); }
  }

  async function toggleSection(key: string, visible: boolean) {
    if (!sectionRecord) return;
    const sections = sectionRecord.data.sections && typeof sectionRecord.data.sections === "object" && !Array.isArray(sectionRecord.data.sections) ? sectionRecord.data.sections as Record<string, unknown> : {};
    const current = sections[key] && typeof sections[key] === "object" && !Array.isArray(sections[key]) ? sections[key] as Record<string, unknown> : {};
    await persistSectionRecord({ ...sectionRecord.data, sections: { ...sections, [key]: { ...current, visible } } }, visible ? "Section shown on the website." : "Section hidden from the website.");
  }

  async function moveSection(key: string, direction: -1 | 1) {
    if (!sectionRecord) return;
    if (sectionRoot?.slug !== "homepage" && sectionRoot?.slug !== "about" && !reorderableRouteSlugs.includes(sectionRoot?.slug ?? "")) return;
    const sortableWidgets = sectionRoot?.slug === "homepage" ? sectionWidgets.filter((item) => homepageOrderKeys.includes(item.key)) : sectionWidgets;
    const index = sortableWidgets.findIndex((item) => item.key === key);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= sortableWidgets.length) return;
    const order = sortableWidgets.map((item) => item.key);
    [order[index], order[target]] = [order[target], order[index]];
    await persistSectionRecord({ ...sectionRecord.data, sectionOrder: order }, "Section order saved.");
  }

  async function saveRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); if (!collection) return;
    if (!structuredValid) { setError("Finish or correct the structured content fields before saving."); return; }
    let data: Record<string, unknown>;
    try { data = JSON.parse(draftData); if (!data || Array.isArray(data) || typeof data !== "object") throw new Error(); }
    catch { setError("Structured content must be a JSON object."); return; }
    let scheduledAt: string | null = null;
    if (draftStatus === "scheduled") { if (!draftDate) { setError("Set a publication date and time."); return; } scheduledAt = new Date(draftDate).toISOString(); }
    const body = { title: draftTitle, slug: draftSlug, status: draftStatus, position: Number(draftPosition), scheduledAt, data };
    try {
      const persistExisting = Boolean(editing && !editing.id.startsWith("default:"));
      await json(await fetchWithTimeout(persistExisting ? `/api/cms/${collection.key}/${editing!.id}` : `/api/cms/${collection.key}`, { method: persistExisting ? "PATCH" : "POST", headers: { "content-type": "application/json", ...headers() }, body: JSON.stringify(body) }));
      setEditorOpen(false); message(draftStatus === "published" ? "Content published." : "Content saved."); await Promise.all([loadRecords(collection.key), loadStats()]);
    } catch (e) { setError(e instanceof Error ? e.message : "Content could not be saved."); }
  }
  async function publishNavigation(items: MainNavigationItem[]) {
    const record = records.find((item) => item.slug === "main");
    if (!record || !record.id || record.id.startsWith("default:")) { setError("The existing main navigation record could not be found."); return false; }
    setNavigationSaving(true); setError("");
    try {
      const data = { ...record.data, navigationVersion: 2, items };
      const body = { title: record.title, slug: "main", status: "published", position: record.position, scheduledAt: null, data };
      await json(await fetchWithTimeout(`/api/cms/navigation/${record.id}`, { method: "PATCH", headers: { "content-type": "application/json", ...headers() }, body: JSON.stringify(body) }));
      message("Navigation published.");
      await Promise.all([loadRecords("navigation"), loadStats()]);
      return true;
    } catch (e) { setError(e instanceof Error ? e.message : "Navigation could not be published."); return false; }
    finally { setNavigationSaving(false); }
  }
  async function deleteRecord(item: RecordItem) {
    if (item.id.startsWith("default:")) { setError("Built-in page sections are saved when you publish the page record."); return; }
    if (!collection || !window.confirm(`Delete “${item.title}”? This cannot be undone.`)) return;
    try { await json(await fetchWithTimeout(`/api/cms/${collection.key}/${item.id}`, { method: "DELETE", headers: headers() })); message("Record deleted."); await Promise.all([loadRecords(collection.key), loadStats()]); }
    catch (e) { setError(e instanceof Error ? e.message : "Record could not be deleted."); }
  }
  async function showHistory(item: RecordItem) {
    if (!collection) return;
    try { const data = await json<{ revisions: typeof history }>(await fetchWithTimeout(`/api/cms/${collection.key}/${item.id}`, { cache: "no-store" })); setHistoryItem(item); setHistory(data.revisions); }
    catch (e) { setError(e instanceof Error ? e.message : "Revision history could not be loaded."); }
  }
  async function restoreVersion(revisionId: string) {
    if (!historyItem || !collection || !window.confirm("Restore this saved version? The current version will stay in history.")) return;
    try { await json(await fetchWithTimeout(`/api/cms/${collection.key}/${historyItem.id}/restore`, { method: "POST", headers: { "content-type": "application/json", ...headers() }, body: JSON.stringify({ revisionId }) })); setHistoryItem(null); message("Earlier version restored."); await Promise.all([loadRecords(collection.key), loadStats()]); }
    catch (e) { setError(e instanceof Error ? e.message : "Version could not be restored."); }
  }
  function chooseAsset(item: MediaItem) {
    const sourceValue = activeSection ? sectionDraftData : draftData;
    try {
      const data = JSON.parse(sourceValue);
      const parts = mediaKey.match(/[^.\[\]]+|\[\d+\]/g)?.map((part) => part.startsWith("[") ? Number(part.slice(1, -1)) : part) ?? ["image"];
      let current: any = data;
      for (let index = 0; index < parts.length - 1; index += 1) {
        const next = parts[index + 1];
        if (current[parts[index]] === undefined || current[parts[index]] === null) current[parts[index]] = typeof next === "number" ? [] : {};
        current = current[parts[index]];
      }
      current[parts.at(-1)!] = item.url;
      if (activeSection) setSectionDraftData(JSON.stringify(data, null, 2)); else setDraftData(JSON.stringify(data, null, 2));
    } catch { if (activeSection) setSectionDraftData(JSON.stringify({ image: item.url }, null, 2)); else setDraftData(JSON.stringify({ image: item.url }, null, 2)); }
    setPickerOpen(false); message("Media URL added to this content record.");
  }
  function chooseFieldMedia(path: string) { setMediaKey(path); setMediaError(""); setPickerOpen(true); }
  async function uploadFiles(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []); if (!files.length) return;
    setUploading(true); setError("");
    try {
      for (const file of files) {
        if (!/^(image\/(jpeg|png|webp)|video\/mp4)$/.test(file.type)) { setError(`${file.name}: choose JPG, PNG, WebP, or MP4.`); continue; }
        const max = file.type === "video/mp4" ? 150 * 1024 * 1024 : 15 * 1024 * 1024;
        if (file.size > max) { setError(`${file.name}: exceeds the ${sizeLabel(max)} file limit.`); continue; }
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 5 * 60 * 1000);
        try {
          await upload(file.name, file, { access: "public", handleUploadUrl: "/api/admin/media/upload", abortSignal: controller.signal, clientPayload: JSON.stringify({ csrf, title: file.name.replace(/\.[^.]+$/, ""), category: uploadCategory, altText: uploadAlt }) });
        } catch (e) {
          setError(controller.signal.aborted ? `${file.name}: upload timed out. Check your connection and try again.` : e instanceof Error ? `${file.name}: ${e.message}` : `${file.name}: upload failed.`);
        } finally {
          window.clearTimeout(timeout);
        }
      }
    } finally {
      setUploading(false); input.value = ""; message("Upload finished. Refresh if it does not appear yet."); await loadMedia();
    }
  }
  async function saveMedia(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!mediaEditor) return;
    try { await json(await fetchWithTimeout(`/api/cms/media/${mediaEditor.id}`, { method: "PATCH", headers: { "content-type": "application/json", ...headers() }, body: JSON.stringify(mediaDraft) })); setMediaEditor(null); message("Media details saved."); await loadMedia(); }
    catch (e) { setError(e instanceof Error ? e.message : "Media details could not be saved."); }
  }
  async function deleteAsset(item: MediaItem) {
    if (!window.confirm(`Delete ${item.filename}? Its references will be checked first.`)) return;
    try { await json(await fetchWithTimeout(`/api/cms/media/${item.id}`, { method: "DELETE", headers: headers() })); setSelectedMedia(null); message("Media deleted."); await Promise.all([loadMedia(), loadStats()]); }
    catch (e) { setError(e instanceof Error ? e.message : "Media could not be deleted."); }
  }
  async function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try { await json(await fetchWithTimeout("/api/admin/users", { method: "POST", headers: { "content-type": "application/json", ...headers() }, body: JSON.stringify(userDraft) })); setUserModal(false); setUserDraft({ email: "", name: "", role: "editor", password: "", permissions: [] }); message("Administrator added."); await loadUsers(); }
    catch (e) { setError(e instanceof Error ? e.message : "Account could not be created."); }
  }
  async function updateUser(account: UserItem, updates: Record<string, unknown>) {
    try { await json(await fetchWithTimeout("/api/admin/users", { method: "PATCH", headers: { "content-type": "application/json", ...headers() }, body: JSON.stringify({ email: account.email, ...updates }) })); message("Account updated."); await loadUsers(); }
    catch (e) { setError(e instanceof Error ? e.message : "Account could not be updated."); }
  }

  let activeSectionVisible = true;
  try { const data = JSON.parse(sectionDraftData); activeSectionVisible = data.visible !== false; } catch { activeSectionVisible = false; }
  const isHomepageServicesSection = activeSection?.collectionKey === "homepage" && activeSection.key === "services";
  const sectionPreviewPath = sectionRoot?.slug === "homepage" ? "/" : sectionRoot?.slug === "about" ? "/about" : pagePreviewPaths[sectionRoot?.slug ?? ""] ?? (collection?.path || "/");

  if (checking) return <div className="desire-admin-loading"><span className="admin-spinner" />Preparing admin workspace…</div>;
  if (!user) return <Login email={email} password={password} remember={remember} showPassword={showPassword} resetHelp={resetHelp} error={error} onEmail={setEmail} onPassword={setPassword} onRemember={setRemember} onShowPassword={setShowPassword} onResetHelp={setResetHelp} onSubmit={signIn} />;

  return <div className="desire-admin-shell">
    <aside className={`admin-sidebar ${navOpen ? "is-open" : ""}`}>
      <div className="admin-sidebar-brand"><span className="admin-brand-mark">D</span><span><strong>Desire</strong><small>CONTENT STUDIO</small></span><button className="admin-close-nav" onClick={() => setNavOpen(false)} aria-label="Close navigation"><X size={17} /></button></div>
      <div className="admin-workspace"><span className="admin-workspace-badge">D</span><span><strong>Desire Education</strong><small>Website workspace</small></span><ChevronDown size={14} /></div>
      <nav className="admin-nav"><button className={`admin-nav-item ${view === "dashboard" ? "active" : ""}`} onClick={() => navigate("dashboard")}><LayoutDashboard size={17} />Dashboard</button>
        {adminPages.map(([key, label]) => {
          const active = (view === key && (key !== "navigation" || settingsContext === "website")) || (key === "websiteSettings" && (view === "websiteSettings" || websiteSettingsCollections.includes(view))) || (key === "footerSettings" && (view === "footerSettings" || view === "siteSettings" || (view === "navigation" && settingsContext === "footer")));
          const Icon = key === "destinations" ? Compass : key === "universities" ? Building2 : key === "courses" ? BookOpen : key === "scholarships" ? Sparkles : key === "team" ? Users : key === "testimonials" ? MessageCircle : key === "blogPosts" ? Newspaper : key === "mediaLibrary" ? ImagePlus : key === "navigation" ? ListOrdered : key === "footerSettings" || key === "websiteSettings" ? Settings2 : key === "enquiries" || key === "appointments" ? Mail : FileText;
          return <button key={key} className={`admin-nav-item ${active ? "active" : ""}`} onClick={() => navigate(key)}><Icon size={16} />{label}</button>;
        })}
        {user.role === "super_admin" && <div className="admin-nav-group"><span className="admin-nav-label"><Shield size={13} />System</span><button className={`admin-nav-item ${view === "users" ? "active" : ""}`} onClick={() => navigate("users")}><Users size={16} />Users &amp; roles</button><button className={`admin-nav-item ${view === "activity" ? "active" : ""}`} onClick={() => navigate("activity")}><Activity size={16} />Activity logs</button></div>}
      </nav>
      <div className="admin-sidebar-bottom"><div className="admin-connection"><span /><div><strong>CMS connected</strong><small>Persistent content storage</small></div></div><button className="admin-user-menu" onClick={signOut}><span className="admin-avatar">{user.name.slice(0, 1).toUpperCase()}</span><span><strong>{user.name}</strong><small>{user.role.replaceAll("_", " ")}</small></span><LogOut size={15} /></button></div>
    </aside>
    <section className="admin-main-column">
      <header className="admin-topbar"><button className="admin-mobile-menu" onClick={() => setNavOpen(true)} aria-label="Open navigation"><Menu size={19} /></button><div className="admin-breadcrumb"><span>Desire Admin</span><ChevronRight size={14} /><strong>{view === "dashboard" ? "Overview" : view === "mediaLibrary" ? "Media Library" : view === "users" ? "Users & roles" : view === "activity" ? "Activity logs" : view === "footerSettings" ? "Footer Settings" : view === "websiteSettings" ? "Website Settings" : view === "navigation" ? settingsContext === "footer" ? "Footer Navigation" : "Navigation Management" : collection?.label}</strong></div><div className="admin-top-actions"><button className="admin-icon-button" title="Activity" onClick={() => navigate("activity")}><Activity size={17} /></button><button className="admin-avatar" onClick={signOut} title="Sign out">{user.name.slice(0, 1).toUpperCase()}</button></div></header>
      {error && <div className="admin-inline-alert" role="alert">{error}<button onClick={() => setError("")} aria-label="Dismiss"><X size={15} /></button></div>}
      {view === "dashboard" && <Dashboard stats={stats} refresh={() => void loadStats()} navigate={navigate} quickCreate={(key) => { navigate(key); setEditing(null); setDraftTitle(""); setDraftSlug(""); setDraftStatus("draft"); setDraftPosition("0"); setDraftDate(""); setDraftData("{}"); setStructuredValid(true); setEditorOpen(true); }} />}
      {view === "websiteSettings" && <SettingsHub mode="website" open={(key) => navigateSettings(key, "website")} />}
      {view === "footerSettings" && <SettingsHub mode="footer" open={(key) => navigateSettings(key, "footer")} />}
      {view === "navigation" && settingsContext === "website" && <NavigationManager record={records.find((item) => item.slug === "main") ?? null} loading={loading} saving={navigationSaving} publish={publishNavigation} />}
      {collection && sectionRoot && sectionRecord && <div className="admin-content admin-section-catalog">
        {(view === "pages" || (routeTargets[view]?.length ?? 0) > 1) && <label className="admin-section-target">Page or template<select value={sectionTarget} onChange={(event) => setSectionTarget(event.target.value)}>{(view === "pages" ? routeTargets.pages : routeTargets[view] ?? []).map((slug) => <option key={slug} value={slug}>{slug.split("-").map((part) => part[0]?.toUpperCase() + part.slice(1)).join(" ")}</option>)}</select></label>}
        {sectionLoading ? <div className="admin-loading-row"><span className="admin-spinner" />Loading page sections…</div> : <PageSectionWidgets title={sectionRecord.title} description={`Edit each existing ${sectionRoot.slug === "homepage" ? "homepage" : sectionRoot.slug === "about" ? "About" : "page"} section independently. Saved changes use the current ${sectionRoot.collectionKey} CMS record.`} widgets={sectionWidgets} reorderableKeys={sectionRoot.slug === "homepage" ? sectionWidgets.filter((item) => homepageOrderKeys.includes(item.key)).map((item) => item.key) : sectionRoot.slug === "about" || reorderableRouteSlugs.includes(sectionRoot.slug) ? sectionWidgets.map((item) => item.key) : []} onEdit={editSection} onToggle={(key, visible) => void toggleSection(key, visible)} onMove={(key, direction) => void moveSection(key, direction)} />}
      </div>}
      {collection && !(view === "navigation" && settingsContext === "website") && <CollectionPage collection={collection} records={view === "navigation" ? records.filter((item) => item.slug === "footer") : records} counts={stats?.counts[collection.key]} loading={loading} query={recordSearch} status={recordStatus} sort={sort} setQuery={setRecordSearch} setStatus={setRecordStatus} setSort={setSort} refresh={() => void loadRecords(collection.key)} create={newRecord} edit={editRecord} remove={deleteRecord} history={showHistory} />}
      {view === "mediaLibrary" && <MediaPage records={media} total={mediaTotal} loading={mediaLoading} offset={mediaOffset} search={mediaSearch} category={mediaCategory} type={mediaType} sort={mediaSort} layout={mediaView} uploading={uploading} uploadCategory={uploadCategory} uploadAlt={uploadAlt} setSearch={setMediaSearch} setCategory={setMediaCategory} setType={setMediaType} setSort={setMediaSort} setLayout={setMediaView} loadMore={() => void loadMedia(false)} refresh={() => void loadMedia()} setUploadCategory={setUploadCategory} setUploadAlt={setUploadAlt} uploadFiles={uploadFiles} select={setSelectedMedia} />}
      {view === "users" && <UsersPage users={users} create={() => setUserModal(true)} update={updateUser} />}
      {view === "activity" && <ActivityPage items={stats?.activity ?? []} refresh={() => void loadStats()} />}
    </section>
    {toast && <div className="admin-toast" role="status"><Check size={16} />{toast}</div>}

    {activeSection && <div className="admin-full-section-editor" role="region" aria-label={`${activeSection.key} section editor`}>
      <header className="admin-full-section-toolbar"><div className="admin-full-section-title"><button type="button" className="admin-secondary-button admin-small" onClick={() => setActiveSection(null)}><ChevronRight className="admin-back-chevron" size={14} />Back to {collection?.label ?? "page"}</button><div><small>{sectionRecord?.title ?? "PAGE"} / SECTION</small><h1>{activeSection.key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ")}</h1></div></div><div className="admin-full-section-actions"><a className="admin-secondary-button admin-small" href={sectionPreviewPath} target="_blank" rel="noreferrer">Preview page <ArrowUpRight size={14} /></a><button className="admin-secondary-button" type="submit" form="admin-section-edit-form" disabled={sectionSaving}>{sectionSaving ? "Saving…" : "Save changes"}</button><button className="admin-primary-button" type="button" disabled={sectionSaving} onClick={() => void commitSection(true)}>{sectionSaving ? "Saving…" : "Publish section"}</button></div></header>
      {error && <div className="admin-full-section-error" role="alert">{error}<button type="button" onClick={() => setError("")}>Dismiss</button></div>}
      <form id="admin-section-edit-form" className="admin-full-section-body" onSubmit={saveSection}>
        <main className="admin-full-section-main"><div className="admin-full-section-intro"><span>SECTION CONTENT</span><p>Edit the fields used by this existing website section. Media selection writes to the same CMS record.</p></div><StructuredFieldsEditor value={sectionDraftData} onChange={setSectionDraftData} onValidityChange={setSectionStructuredValid} onPickMedia={(path) => void chooseFieldMedia(path)} sectionKey={activeSection.key} hideDesignField={isHomepageServicesSection} /></main>
        <aside className="admin-full-section-settings"><div className="admin-full-settings-heading"><Settings2 size={17} /><div><strong>Section settings</strong><small>Visibility and supported display options</small></div></div><label className="admin-section-visible-control"><span><strong>Show on website</strong><small>Hidden sections remain saved in the CMS.</small></span><input type="checkbox" checked={activeSectionVisible} onChange={(event) => setEditorSectionVisibility(event.target.checked)} /></label>{isHomepageServicesSection && <HomepageServicesStyleControls value={sectionDraftData} onChange={setSectionDraftData} />}<div className="admin-settings-note"><strong>{isHomepageServicesSection ? "Responsive behaviour" : "Layout, spacing and media"}</strong><p>{isHomepageServicesSection ? "Desktop uses three columns, tablet two and mobile one. Save or publish to apply these styles to the homepage." : "Existing layout, background, image, typography and responsive fields are available in the section content editor when that section supports them."}</p></div><div className="admin-settings-note"><strong>Publishing status</strong><p>Current page status: <em className={`status-${sectionRecord?.status ?? "published"}`}>{sectionRecord?.status ?? "published"}</em></p></div></aside>
      </form>
    </div>}

    {editorOpen && collection && <div className="admin-backdrop admin-fullscreen-backdrop"><section className="admin-modal admin-editor" role="dialog" aria-modal="true"><div className="admin-modal-header"><div><small>{collection.label.toUpperCase()}</small><h2>{editing ? "Edit content" : "Create content"}</h2></div><div className="admin-modal-heading-actions">{previewPath && <a className="admin-secondary-button admin-small" href={previewPath} target="_blank" rel="noreferrer">Preview public page <ArrowUpRight size={13} /></a>}<button className="admin-icon-button" onClick={() => setEditorOpen(false)} aria-label="Close"><X size={18} /></button></div></div><form onSubmit={saveRecord}><div className="admin-form-grid"><label>Title<input value={draftTitle} onChange={(event) => setDraftTitle(event.target.value)} required /></label><label>URL slug<input value={draftSlug} onChange={(event) => setDraftSlug(event.target.value)} placeholder="auto-generated from title" /></label><label>Status<select value={draftStatus} onChange={(event) => setDraftStatus(event.target.value)}><option value="draft">Draft</option><option value="published">Published</option><option value="scheduled">Scheduled</option><option value="archived">Archived</option></select></label><label>Display order<input type="number" value={draftPosition} onChange={(event) => setDraftPosition(event.target.value)} /></label>{draftStatus === "scheduled" && <label className="admin-wide">Publish date<input type="datetime-local" value={draftDate} onChange={(event) => setDraftDate(event.target.value)} required /></label>}</div><div className="admin-json-label"><label htmlFor="cms-json">{collection.key === "homepage" || collection.key === "about" || collection.key === "pages" ? "Page sections" : "Structured content"}</label><button type="button" className="admin-secondary-button admin-small" onClick={() => { setMediaError(""); setPickerOpen(true); }}><ImagePlus size={14} />Select media</button></div><p className="admin-help">Select a page section to edit its copy, links, media, and repeated items. Publishing updates the public page and keeps a revision.</p><StructuredFieldsEditor value={draftData} onChange={setDraftData} onValidityChange={setStructuredValid} onPickMedia={(path) => void chooseFieldMedia(path)} /><div className="admin-media-key"><span>Media field path for the picker above</span><input value={mediaKey} onChange={(event) => setMediaKey(event.target.value)} /></div><div className="admin-modal-actions"><button type="button" className="admin-secondary-button" onClick={() => setEditorOpen(false)}>Cancel</button><button type="submit" className="admin-primary-button">{draftStatus === "published" ? "Save and publish" : "Save changes"}</button></div></form></section></div>}

    {pickerOpen && <div className="admin-backdrop admin-media-picker-backdrop">
      <section className="admin-modal admin-picker" role="dialog" aria-modal="true" aria-busy={mediaLoading}>
        <div className="admin-modal-header"><div><small>MEDIA LIBRARY</small><h2>Choose an asset</h2></div><button type="button" className="admin-icon-button" onClick={() => setPickerOpen(false)} aria-label="Close"><X size={18} /></button></div>
        <div className="admin-toolbar"><label><Search size={14} /><input value={mediaSearch} onChange={(event) => setMediaSearch(event.target.value)} placeholder="Search files" /></label><select value={mediaCategory} onChange={(event) => setMediaCategory(event.target.value)}><option value="all">All categories</option>{mediaCategories.map((item) => <option key={item}>{item}</option>)}</select><select value={mediaType} onChange={(event) => setMediaType(event.target.value)} aria-label="Filter media type"><option value="all">Images and videos</option><option value="image">Images</option><option value="video">Videos</option></select></div>
        <div className="admin-picker-grid">{media.map((item) => <button type="button" key={item.id} onClick={() => chooseAsset(item)}>{item.mimeType.startsWith("video/") ? <video src={item.url} muted preload="metadata" /> : <img src={item.url} alt={item.altText || item.title} loading="lazy" />}<span>{item.filename}</span></button>)}</div>
        {mediaLoading && !media.length && <div className="admin-loading-row"><span className="admin-spinner" />Loading media library…</div>}
        {mediaError && <div className="admin-alert" role="alert">{mediaError}</div>}
        {!mediaLoading && !mediaError && !media.length && <EmptyState title="No matching media" detail="Import or upload media to use it in this content record." />}
        {media.length > 0 && mediaOffset < mediaTotal && <div className="admin-modal-actions"><button type="button" className="admin-secondary-button" disabled={mediaLoading} onClick={() => void loadMedia(false)}>{mediaLoading ? "Loading…" : "Load more media"}</button></div>}
      </section>
    </div>}

    {selectedMedia && <MediaDetails item={selectedMedia} close={() => setSelectedMedia(null)} edit={() => { setMediaDraft({ ...selectedMedia }); setMediaEditor(selectedMedia); setSelectedMedia(null); }} remove={() => void deleteAsset(selectedMedia)} copied={() => message("Media URL copied.")} />}
    {mediaEditor && <div className="admin-backdrop"><section className="admin-modal admin-editor" role="dialog" aria-modal="true"><div className="admin-modal-header"><div><small>MEDIA DETAILS</small><h2>Edit asset details</h2></div><button className="admin-icon-button" onClick={() => setMediaEditor(null)} aria-label="Close"><X size={18} /></button></div><form onSubmit={saveMedia}><div className="admin-form-grid"><label>Title<input value={mediaDraft.title ?? ""} onChange={(event) => setMediaDraft({ ...mediaDraft, title: event.target.value })} required /></label><label>Category<select value={mediaDraft.category ?? "Other"} onChange={(event) => setMediaDraft({ ...mediaDraft, category: event.target.value })}>{mediaCategories.map((item) => <option key={item}>{item}</option>)}</select></label><label className="admin-wide">Alt text<input value={mediaDraft.altText ?? ""} onChange={(event) => setMediaDraft({ ...mediaDraft, altText: event.target.value })} /></label><label className="admin-wide">Caption<input value={mediaDraft.caption ?? ""} onChange={(event) => setMediaDraft({ ...mediaDraft, caption: event.target.value })} /></label><label className="admin-wide">Description<textarea rows={3} value={mediaDraft.description ?? ""} onChange={(event) => setMediaDraft({ ...mediaDraft, description: event.target.value })} /></label><label>Creator<input value={mediaDraft.creator ?? ""} onChange={(event) => setMediaDraft({ ...mediaDraft, creator: event.target.value })} /></label><label>License<input value={mediaDraft.license ?? ""} onChange={(event) => setMediaDraft({ ...mediaDraft, license: event.target.value })} /></label><label>Source URL<input value={mediaDraft.sourceUrl ?? ""} onChange={(event) => setMediaDraft({ ...mediaDraft, sourceUrl: event.target.value })} /></label><label>License URL<input value={mediaDraft.licenseUrl ?? ""} onChange={(event) => setMediaDraft({ ...mediaDraft, licenseUrl: event.target.value })} /></label></div><div className="admin-modal-actions"><button type="button" className="admin-secondary-button" onClick={() => setMediaEditor(null)}>Cancel</button><button className="admin-primary-button">Save media details</button></div></form></section></div>}
    {historyItem && <div className="admin-backdrop"><section className="admin-modal admin-history" role="dialog" aria-modal="true"><div className="admin-modal-header"><div><small>REVISION HISTORY</small><h2>{historyItem.title}</h2></div><button className="admin-icon-button" onClick={() => setHistoryItem(null)} aria-label="Close"><X size={18} /></button></div>{history.map((item) => <div className="admin-history-row" key={item.id}><Clock3 size={16} /><span><strong>{prettyDate(item.date)}</strong><small>Saved by {item.actor}</small></span><button className="admin-secondary-button admin-small" onClick={() => void restoreVersion(item.id)}>Restore</button></div>)}{!history.length && <EmptyState title="No revisions yet" detail="Every saved change will appear here." />}</section></div>}

    {userModal && <div className="admin-backdrop"><section className="admin-modal admin-editor" role="dialog" aria-modal="true"><div className="admin-modal-header"><div><small>ADMIN ACCESS</small><h2>Add administrator</h2></div><button className="admin-icon-button" onClick={() => setUserModal(false)} aria-label="Close"><X size={18} /></button></div><form onSubmit={createUser}><div className="admin-form-grid"><label>Name<input value={userDraft.name} onChange={(event) => setUserDraft({ ...userDraft, name: event.target.value })} required /></label><label>Email<input type="email" value={userDraft.email} onChange={(event) => setUserDraft({ ...userDraft, email: event.target.value })} required /></label><label>Role<select value={userDraft.role} onChange={(event) => setUserDraft({ ...userDraft, role: event.target.value })}><option value="editor">Editor</option><option value="admin">Admin</option><option value="super_admin">Super Admin</option></select></label><label>Temporary password<input type="password" minLength={14} value={userDraft.password} onChange={(event) => setUserDraft({ ...userDraft, password: event.target.value })} required /></label></div>{userDraft.role === "editor" && <div className="admin-permissions"><strong>Editor permissions</strong><div>{cmsCollections.map((item) => <label key={item.key}><input type="checkbox" checked={userDraft.permissions.includes(item.key)} onChange={(event) => setUserDraft({ ...userDraft, permissions: event.target.checked ? [...userDraft.permissions, item.key] : userDraft.permissions.filter((key) => key !== item.key) })} />{item.label}</label>)}</div></div>}<div className="admin-modal-actions"><button type="button" className="admin-secondary-button" onClick={() => setUserModal(false)}>Cancel</button><button className="admin-primary-button">Create account</button></div></form></section></div>}
  </div>;
}

function Login({ email, password, remember, showPassword, resetHelp, error, onEmail, onPassword, onRemember, onShowPassword, onResetHelp, onSubmit }: { email: string; password: string; remember: boolean; showPassword: boolean; resetHelp: boolean; error: string; onEmail: (value: string) => void; onPassword: (value: string) => void; onRemember: (value: boolean) => void; onShowPassword: (value: boolean) => void; onResetHelp: (value: boolean) => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <div className="desire-admin-login"><section className="admin-login-card"><div className="admin-login-brand"><span className="admin-brand-mark">D</span><span><strong>Desire</strong><small>EDUCATIONAL CONSULTANCY</small></span></div><div className="admin-login-intro"><span>SECURE CONTENT WORKSPACE</span><h1>Welcome back.</h1><p>Sign in to manage Desire’s website content and media.</p></div><form onSubmit={onSubmit} className="admin-login-form"><label>Email address<input type="email" autoComplete="username" value={email} onChange={(event) => onEmail(event.target.value)} placeholder="you@desireedunepal.com" required /></label><label>Password<span className="admin-password"><input type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => onPassword(event.target.value)} placeholder="Enter your password" required /><button type="button" onClick={() => onShowPassword(!showPassword)}>{showPassword ? "Hide" : "Show"}</button></span></label><div className="admin-login-options"><label><input type="checkbox" checked={remember} onChange={(event) => onRemember(event.target.checked)} />Remember this device</label><button type="button" onClick={() => onResetHelp(!resetHelp)}>Forgot password?</button></div>{resetHelp && <div className="admin-reset-help">A Super Admin can reset your password in Users &amp; Roles. For the initial account, the project owner can rotate the hash in the secure deployment environment.</div>}{error && <div className="admin-alert" role="alert">{error}</div>}<button className="admin-primary-button admin-login-submit"><LockKeyhole size={16} />Sign in securely</button></form><div className="admin-login-foot"><Shield size={15} />Protected administrator access</div></section><aside className="admin-login-aside"><span className="admin-aside-eyebrow">DESIRE EDUCATIONAL CONSULTANCY</span><h2>Thoughtful guidance deserves a clear place to grow.</h2><p>Keep the details, stories, and resources behind every student journey in one considered workspace.</p><div className="admin-aside-callout"><Sparkles size={18} /><div><strong>One shared workspace</strong><small>Pages · academics · resources · media</small></div></div><small className="admin-aside-foot">Kathmandu, Nepal <i /> Est. 2015</small></aside></div>;
}

function SettingsHub({ mode, open }: { mode: "website" | "footer"; open: (key: string) => void }) {
  const groups = mode === "footer" ? [{ title: "Footer content", keys: ["siteSettings", "navigation"] }] : [
    { title: "Pages and sections", keys: ["pages", "financialGuides", "studentSupport", "parentGuides", "faqs", "interviewQuestions"] },
    { title: "Site records", keys: ["blogCategories", "imageCredits", "branches"] },
    { title: "Search and policy", keys: ["seoSettings", "privacyPolicy"] },
  ];
  return <div className="admin-content"><div className="admin-page-heading"><div><small>{mode === "footer" ? "WEBSITE / FOOTER" : "WEBSITE / SETTINGS"}</small><h1>{mode === "footer" ? "Footer Settings" : "Website Settings"}</h1><p>{mode === "footer" ? "Edit the shared brand and contact record or the footer navigation record already used by the site." : "Manage existing route sections, main navigation, policies, search settings, and supporting content records."}</p></div></div>{groups.map((group) => <section className="admin-settings-group" key={group.title}><div className="admin-card-heading"><h2>{group.title}</h2></div><div className="admin-settings-grid">{group.keys.map((key) => {
    const item = cmsCollections.find((entry) => entry.key === key);
    if (!item) return null;
      const detail = key === "pages" ? "Open the page selector and edit existing route sections one at a time." : key === "navigation" ? "Edit footer navigation columns and links." : item.description;
    return <button type="button" key={key} className="admin-settings-card" onClick={() => open(key)}><span className="admin-settings-card-icon">{key === "navigation" ? <Globe2 size={18} /> : key === "seoSettings" || key === "privacyPolicy" ? <Shield size={18} /> : key === "siteSettings" ? <Settings2 size={18} /> : <FileText size={18} />}</span><span><strong>{mode === "footer" && key === "siteSettings" ? "Logo, contact and company details" : mode === "footer" && key === "navigation" ? "Footer navigation columns" : item.label}</strong><small>{detail}</small></span><ArrowUpRight size={16} /></button>;
  })}</div></section>)}</div>;
}

function Dashboard({ stats, refresh, navigate, quickCreate }: { stats: DashboardStats | null; refresh: () => void; navigate: (key: string) => void; quickCreate: (key: string) => void }) {
  return <div className="admin-content"><div className="admin-page-heading"><div><small>CONTENT OVERVIEW</small><h1>Good work starts with a clear view.</h1><p>Here’s the latest across Desire’s website content and media.</p></div><button className="admin-secondary-button" onClick={refresh}><Activity size={15} />Refresh overview</button></div><div className="admin-stats-grid">{cards.map(([key, label]) => <article className="admin-stat-card" key={key}><span>{key === "mediaFiles" ? <FileImage size={18} /> : key === "blogArticles" ? <Newspaper size={18} /> : key === "teamMembers" ? <Users size={18} /> : key === "destinations" ? <Compass size={18} /> : key === "universities" ? <Building2 size={18} /> : key === "scholarships" ? <Sparkles size={18} /> : key === "courses" ? <Library size={18} /> : <FileText size={18} />}</span><small>{label}</small><strong>{stats?.totals[key]?.toLocaleString() ?? "—"}</strong><em>Database records</em></article>)}</div><div className="admin-dashboard-grid"><section className="admin-card"><div className="admin-card-heading"><div><small>CONTENT WORKFLOW</small><h2>Recently updated</h2></div><button className="admin-link" onClick={() => navigate("pages")}>View pages <ArrowUpRight size={13} /></button></div><div className="admin-recent-list">{stats?.recentlyUpdated.map((item) => <button key={`${item.collection}-${item.id}`} onClick={() => navigate(item.collection)}><FileText size={16} /><span><strong>{item.title}</strong><small>{cmsCollections.find(({ key }) => key === item.collection)?.label ?? item.collection}</small></span><i className={`status-${item.status}`}>{item.status}</i><ChevronRight size={14} /></button>)}{!stats?.recentlyUpdated.length && <EmptyState title="No content activity yet" detail="Import the current website records to populate the overview." />}</div></section><section className="admin-card"><div className="admin-card-heading"><div><small>QUICK ACTIONS</small><h2>Jump in</h2></div></div><div className="admin-quick-list"><button onClick={() => navigate("homepage")}><LayoutDashboard size={17} /><span><strong>Edit homepage</strong><small>Hero and homepage sections</small></span><ChevronRight size={14} /></button><button onClick={() => quickCreate("blogPosts")}><Newspaper size={17} /><span><strong>Write an article</strong><small>Start a journal draft</small></span><ChevronRight size={14} /></button><button onClick={() => navigate("mediaLibrary")}><ImagePlus size={17} /><span><strong>Open media library</strong><small>Search or reuse assets</small></span><ChevronRight size={14} /></button><button onClick={() => quickCreate("team")}><Users size={17} /><span><strong>Add team profile</strong><small>Create a public profile</small></span><ChevronRight size={14} /></button></div></section></div><section className="admin-card admin-activity-card"><div className="admin-card-heading"><div><small>PUBLISHING ACTIVITY</small><h2>Recent activity</h2></div><button className="admin-link" onClick={() => navigate("activity")}>View activity log <ArrowUpRight size={13} /></button></div><ActivityList items={stats?.activity ?? []} /></section></div>;
}

function CollectionPage({ collection, records, counts, loading, query, status, sort, setQuery, setStatus, setSort, refresh, create, edit, remove, history }: { collection: CmsCollection; records: RecordItem[]; counts?: { total: number; published: number; draft: number }; loading: boolean; query: string; status: string; sort: string; setQuery: (value: string) => void; setStatus: (value: string) => void; setSort: (value: string) => void; refresh: () => void; create: () => void; edit: (item: RecordItem) => void; remove: (item: RecordItem) => void; history: (item: RecordItem) => void }) {
  return <div className="admin-content"><div className="admin-page-heading"><div><small>{collection.group.toUpperCase()} / WEBSITE CONTENT</small><h1>{collection.label}</h1><p>{collection.description}</p></div><button className="admin-primary-button" onClick={create}><Plus size={16} />Add {collection.label.toLowerCase().replace(/s$/, "")}</button></div><div className="admin-module-summary"><span><strong>{counts?.total ?? records.length}</strong> total</span><span><strong>{counts?.published ?? records.filter((item) => item.status === "published").length}</strong> published</span><span><strong>{counts?.draft ?? records.filter((item) => item.status === "draft").length}</strong> drafts</span><span className="admin-summary-note"><Sparkles size={15} />Saved changes are tracked in revision history.</span></div><section className="admin-card admin-record-card"><div className="admin-toolbar"><label><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${collection.label.toLowerCase()}`} /></label><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option><option value="published">Published</option><option value="draft">Draft</option><option value="scheduled">Scheduled</option><option value="archived">Archived</option></select><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="updated">Recently updated</option><option value="alphabetical">Alphabetical</option><option value="position">Display order</option></select><button className="admin-icon-button" onClick={refresh} title="Refresh"><Activity size={15} /></button></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Content</th><th>URL slug</th><th>Status</th><th>Order</th><th>Last updated</th><th /></tr></thead><tbody>{records.map((item) => <tr key={item.id}><td><button className="admin-content-name" onClick={() => edit(item)}><span><FileText size={15} /></span><span><strong>{item.title}</strong><small>{String(item.data?.leadStatus ?? item.data?.category ?? item.data?.country ?? collection.label)}</small></span></button></td><td><code>{item.slug || "—"}</code></td><td><i className={`status-${item.data?.leadStatus ?? item.status}`}>{String(item.data?.leadStatus ?? item.status)}</i></td><td>{item.position}</td><td>{prettyDate(item.updatedAt)}</td><td><div className="admin-row-actions">{!item.id.startsWith("default:") && <button onClick={() => history(item)} title="Revision history"><Clock3 size={15} /></button>}<button onClick={() => edit(item)} title="Edit"><Settings2 size={15} /></button>{!item.id.startsWith("default:") && <button onClick={() => remove(item)} title="Delete"><Trash2 size={15} /></button>}</div></td></tr>)}</tbody></table>{loading && <div className="admin-loading-row"><span className="admin-spinner" />Loading records…</div>}{!records.length && !loading && <EmptyState title="No records in this module yet" detail="Start with the imported website content or add a record." action={<button className="admin-secondary-button" onClick={create}><Plus size={14} />Add the first record</button>} />}</div><div className="admin-table-footer">Showing {records.length} records <span>Use search and status filters to narrow the list.</span></div></section></div>;
}

function MediaPage({ records, total, loading, offset, search, category, type, sort, layout, uploading, uploadCategory, uploadAlt, setSearch, setCategory, setType, setSort, setLayout, loadMore, refresh, setUploadCategory, setUploadAlt, uploadFiles, select }: { records: MediaItem[]; total: number; loading: boolean; offset: number; search: string; category: string; type: string; sort: string; layout: "grid" | "list"; uploading: boolean; uploadCategory: string; uploadAlt: string; setSearch: (value: string) => void; setCategory: (value: string) => void; setType: (value: string) => void; setSort: (value: string) => void; setLayout: (value: "grid" | "list") => void; loadMore: () => void; refresh: () => void; setUploadCategory: (value: string) => void; setUploadAlt: (value: string) => void; uploadFiles: (event: ChangeEvent<HTMLInputElement>) => void; select: (asset: MediaItem) => void }) {
  return (
    <div className="admin-content">
      <div className="admin-page-heading">
        <div><small>MEDIA / ASSET LIBRARY</small><h1>Media Library</h1><p>Search, preview, and reuse the images and video already used across Desire’s website.</p></div>
        <label className={`admin-primary-button admin-upload ${uploading ? "busy" : ""}`}><Upload size={15} />{uploading ? "Uploading…" : "Upload media"}<input type="file" accept="image/jpeg,image/png,image/webp,video/mp4" multiple onChange={uploadFiles} disabled={uploading} /></label>
      </div>
      <div className="admin-upload-settings">
        <label>Default category<select value={uploadCategory} onChange={(event) => setUploadCategory(event.target.value)}>{mediaCategories.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Alt text for new images<input value={uploadAlt} onChange={(event) => setUploadAlt(event.target.value)} placeholder="Describe the image for accessibility" /></label>
        <span>Images to 15 MB · MP4 videos to 150 MB</span>
      </div>
      <section className="admin-card admin-library">
        <div className="admin-toolbar">
          <label><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by filename, title, or alt text" /></label>
          <select value={type} onChange={(event) => setType(event.target.value)}><option value="all">All types</option><option value="image">Images</option><option value="video">Videos</option></select>
          <select value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{mediaCategories.map((item) => <option key={item}>{item}</option>)}</select>
          <select value={sort} onChange={(event) => setSort(event.target.value)}><option value="date">Newest first</option><option value="alpha">Alphabetical</option></select>
          <div className="admin-view-switch"><button className={layout === "grid" ? "selected" : ""} aria-label="Grid view" onClick={() => setLayout("grid")}><LayoutDashboard size={15} /></button><button className={layout === "list" ? "selected" : ""} aria-label="List view" onClick={() => setLayout("list")}><FileText size={15} /></button></div>
          <button className="admin-icon-button" title="Refresh media" onClick={refresh}><Activity size={15} /></button>
        </div>
        <div className={`admin-media-grid ${layout === "list" ? "list-layout" : ""}`}>
          {records.map((item) => (
            <button className="admin-media-tile" key={item.id} onClick={() => select(item)}>
              <span className="admin-media-thumbnail">{item.mimeType.startsWith("video/") ? <><video src={item.url} muted preload="metadata" /><i><Video size={14} /></i></> : <img src={item.url} alt={item.altText || item.title} loading="lazy" />}</span>
              <span className="admin-media-caption"><strong title={item.title}>{item.title}</strong><small>{item.filename}</small><small>{item.category} · {sizeLabel(item.fileSize)}</small></span>
            </button>
          ))}
        </div>
        {loading && !records.length && <div className="admin-loading-row"><span className="admin-spinner" />Loading media…</div>}
        {!records.length && !loading && <EmptyState title="Media library is empty" detail="Run the CMS seed command to import the site’s existing image and video assets." />}
        <div className="admin-table-footer">{records.length} of {total} assets{offset < total && <button className="admin-secondary-button admin-small" onClick={loadMore}>Load more <ChevronDown size={13} /></button>}</div>
      </section>
    </div>
  );
}
function MediaDetails({ item, close, edit, remove, copied }: { item: MediaItem; close: () => void; edit: () => void; remove: () => void; copied: () => void }) {
  async function copyUrl() { await navigator.clipboard.writeText(item.url); copied(); }
  return <div className="admin-backdrop" onMouseDown={(event) => event.target === event.currentTarget && close()}><section className="admin-modal admin-media-detail" role="dialog" aria-modal="true"><div className="admin-detail-preview">{item.mimeType.startsWith("video/") ? <video src={item.url} controls /> : <img src={item.url} alt={item.altText || item.title} />}</div><div className="admin-modal-header"><div><small>{item.category.toUpperCase()}</small><h2>{item.title}</h2><p>{item.filename}</p></div><button className="admin-icon-button" onClick={close} aria-label="Close"><X size={18} /></button></div><dl className="admin-file-info"><div><dt>Format</dt><dd>{item.mimeType.split("/")[1]?.toUpperCase()}</dd></div><div><dt>File size</dt><dd>{sizeLabel(item.fileSize)}</dd></div><div><dt>Dimensions</dt><dd>{item.width && item.height ? `${item.width} × ${item.height}` : item.mimeType.startsWith("video/") ? "Video" : "—"}</dd></div><div><dt>Added</dt><dd>{prettyDate(item.createdAt)}</dd></div><div className="wide"><dt>Alt text</dt><dd>{item.altText || "Not set"}</dd></div><div className="wide"><dt>Creator / license</dt><dd>{item.creator || "Creator not set"}{item.license ? ` · ${item.license}` : ""}{item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noreferrer">Original source <ArrowUpRight size={12} /></a>}</dd></div><div className="wide"><dt>Source usage</dt><dd>{item.usage?.length ? `${item.usage.length} source file(s)` : "No current source references found"}</dd></div></dl><div className="admin-url-box"><small>Asset URL</small><div><code>{item.url}</code><button onClick={() => void copyUrl()} aria-label="Copy URL"><Copy size={14} /></button></div></div><div className="admin-modal-actions"><button className="admin-danger-button" onClick={remove}><Trash2 size={14} />Delete</button><button className="admin-secondary-button" onClick={edit}>Edit details</button></div></section></div>;
}

function UsersPage({ users, create, update }: { users: UserItem[]; create: () => void; update: (user: UserItem, updates: Record<string, unknown>) => void }) {
  return <div className="admin-content"><div className="admin-page-heading"><div><small>SYSTEM / ACCESS CONTROL</small><h1>Users &amp; roles</h1><p>Named administrator accounts with scoped content permissions. Public registration is disabled.</p></div><button className="admin-primary-button" onClick={create}><Plus size={15} />Add administrator</button></div><section className="admin-card admin-record-card"><div className="admin-card-heading"><div><small>ACCOUNT DIRECTORY</small><h2>Administrator accounts</h2></div><span>{users.length} accounts</span></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Administrator</th><th>Role</th><th>Permissions</th><th>Status</th><th>Access</th></tr></thead><tbody>{users.map((account) => <tr key={account.email}><td><div className="admin-user-cell"><span className="admin-avatar">{account.name.slice(0, 1).toUpperCase()}</span><span><strong>{account.name}</strong><small>{account.email}</small></span></div></td><td><select value={account.role} onChange={(event) => update(account, { role: event.target.value })}><option value="super_admin">Super Admin</option><option value="admin">Admin</option><option value="editor">Editor</option></select></td><td>{account.role === "editor" ? `${account.permissions?.length ?? 0} modules` : "All content"}</td><td><i className={`status-${account.active ? "published" : "archived"}`}>{account.active ? "Active" : "Disabled"}</i></td><td><button className="admin-secondary-button admin-small" onClick={() => update(account, { active: !account.active })}>{account.active ? "Disable" : "Enable"}</button></td></tr>)}</tbody></table>{!users.length && <EmptyState title="No accounts found" detail="Create an administrator account to begin." />}</div><div className="admin-role-summary"><span><Shield size={16} /><strong>Super Admin</strong><small>Full system access</small></span><span><Settings2 size={16} /><strong>Admin</strong><small>Content, media, publishing</small></span><span><Users size={16} /><strong>Editor</strong><small>Assigned modules only</small></span></div></section></div>;
}

function ActivityPage({ items, refresh }: { items: DashboardStats["activity"]; refresh: () => void }) {
  return <div className="admin-content"><div className="admin-page-heading"><div><small>SYSTEM / AUDIT TRAIL</small><h1>Activity logs</h1><p>Review sign-ins, publishing changes, and media actions.</p></div><button className="admin-secondary-button" onClick={refresh}><Activity size={14} />Refresh</button></div><section className="admin-card admin-activity-card"><ActivityList items={items} /></section></div>;
}

function ActivityList({ items }: { items: DashboardStats["activity"] }) {
  return <div className="admin-activity-list">{items.map((item) => <article key={item.id}><span><Activity size={14} /></span><div><strong>{item.summary}</strong><small>{item.actor} · {item.action}</small></div><time>{prettyDate(item.date)}</time></article>)}{!items.length && <EmptyState title="No activity recorded yet" detail="Publishing and administrator actions are logged here." />}</div>;
}

function EmptyState({ title, detail, action }: { title: string; detail: string; action?: ReactNode }) {
  return <div className="admin-empty"><span><FileText size={18} /></span><strong>{title}</strong><small>{detail}</small>{action}</div>;
}

