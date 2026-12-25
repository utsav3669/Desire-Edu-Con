export type NavigationLink = { label: string; href: string; prefix?: string; all?: boolean; sectionLabel?: boolean; visible?: boolean; targetBlank?: boolean };
export type MainNavigationItem = NavigationLink & { cta?: boolean; panelClass?: "destination-menu" | "small-dropdown"; children?: NavigationLink[] };
export type FooterNavigationGroup = { label: string; items: NavigationLink[] };

const mainOrder = ["Home", "Destinations", "Finances", "Courses", "Student Support", "Parents", "About", "Resources", "Contact"] as const;
const mainDefaults: Record<(typeof mainOrder)[number], MainNavigationItem> = {
  Home: { label: "Home", href: "/" },
  Destinations: { label: "Destinations", href: "/study-abroad", panelClass: "destination-menu", children: [{ label: "Explore all destinations", href: "/study-abroad", all: true }] },
  Finances: { label: "Finances", href: "/plan-your-finances", children: [{ label: "Financial planning hub", href: "/plan-your-finances", all: true }] },
  Courses: { label: "Courses", href: "/courses", children: [{ label: "Course finder", href: "/courses" }, { label: "University directory", href: "/universities" }] },
  "Student Support": { label: "Student Support", href: "/student-support", children: [{ label: "Services", href: "/services" }, { label: "Prepare for departure", href: "/prepare" }, { label: "Arrival guides", href: "/arrival" }] },
  Parents: { label: "Parents", href: "/parents" },
  About: { label: "About", href: "/about", children: [{ label: "Who We Are", href: "/about#who-we-are" }, { label: "Our Team", href: "/about#our-team" }, { label: "Team and office", href: "/about/team-office" }] },
  Resources: { label: "Resources", href: "/blog", children: [{ label: "Scholarships", href: "/scholarships" }, { label: "FAQs", href: "/faqs" }, { label: "Journal", href: "/blog" }, { label: "Student stories", href: "/success-stories" }, { label: "Interview preparation", href: "/interview-preparation" }] },
  Contact: { label: "Contact", href: "/contact", cta: true, children: [{ label: "Book a counselling appointment", href: "/appointments" }, { label: "Office locations", href: "/about/team-office" }] },
};

function safeLink(value: unknown): NavigationLink | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const item = value as Record<string, unknown>;
  const label = typeof item.label === "string" ? item.label.trim().slice(0, 100) : "";
  const href = typeof item.href === "string" ? item.href.trim().slice(0, 500) : "";
  if (!label) return null;
  if (item.sectionLabel === true) return { label, href: "", sectionLabel: true };
  const external = /^https?:\/\//i.test(href);
  if (external) {
    try {
      const url = new URL(href);
      if (!(url.protocol === "http:" || url.protocol === "https:") || !url.hostname || url.username || url.password) return null;
    } catch { return null; }
  } else if (!href.startsWith("/") || href.startsWith("//") || href.includes("\\")) return null;
  return {
    label,
    href,
    ...(typeof item.prefix === "string" ? { prefix: item.prefix.slice(0, 12) } : {}),
    ...(item.all === true ? { all: true } : {}),
    ...(typeof item.visible === "boolean" ? { visible: item.visible } : {}),
    ...(typeof item.targetBlank === "boolean" ? { targetBlank: item.targetBlank } : {}),
  };
}

export function normalizeMainNavigation(data: Record<string, unknown> | null | undefined): MainNavigationItem[] | null {
  if (!data || !Array.isArray(data.items)) return null;
  const parsed = data.items.slice(0, 30).flatMap((value) => {
    const base = safeLink(value);
    if (!base || base.sectionLabel) return [];
    const raw = value as Record<string, unknown>;
    const children = Array.isArray(raw.children) ? raw.children.slice(0, 60).flatMap((child) => {
      if (child && typeof child === "object" && (child as Record<string, unknown>).sectionLabel === true) {
        const label = String((child as Record<string, unknown>).label ?? "").trim().slice(0, 100);
        return label ? [{ label, href: "", sectionLabel: true as const }] : [];
      }
      const link = safeLink(child);
      return link ? [link] : [];
    }) : [];
    const panelClass: MainNavigationItem["panelClass"] = raw.panelClass === "destination-menu" || raw.panelClass === "small-dropdown" ? raw.panelClass : undefined;
    return [{ ...base, ...(raw.cta === true ? { cta: true } : {}), ...(panelClass ? { panelClass } : {}), ...(children.length ? { children } : {}) }];
  });
  if (data.navigationVersion === 2) {
    const home = parsed.find((item) => item.href === "/" || item.label.toLocaleLowerCase() === "home");
    const remaining = parsed.filter((item) => item !== home && item.href !== "/" && item.label.toLocaleLowerCase() !== "home");
    return [{ label: "Home", href: "/", visible: true }, ...remaining].slice(0, 9);
  }
  const labelKey = (label: string) => label.trim().toLowerCase().replace(/\s+/g, " ");
  const aliases: Record<string, (typeof mainOrder)[number]> = {
    home: "Home", destinations: "Destinations", "study abroad": "Destinations", finances: "Finances", finance: "Finances",
    courses: "Courses", "student support": "Student Support", parents: "Parents", about: "About", "about us": "About",
    resources: "Resources", contact: "Contact", "free consultation": "Contact", "book free counselling": "Contact",
  };
  const grouped = new Map<(typeof mainOrder)[number], MainNavigationItem>();
  const contactExtras: NavigationLink[] = [];
  for (const item of parsed) {
    const canonical = aliases[labelKey(item.label)];
    if (!canonical) continue;
    if (labelKey(item.label) === "free consultation" || labelKey(item.label) === "book free counselling") {
      contactExtras.push({ label: item.label, href: item.href });
      continue;
    }
    const previous = grouped.get(canonical);
    grouped.set(canonical, previous ? { ...item, children: [...(previous.children ?? []), ...(item.children ?? [])] } : item);
  }
  return mainOrder.map((label) => {
    const stored = grouped.get(label);
    const fallback = mainDefaults[label];
    const storedChildren = stored?.children ?? [];
    const existingChildren = label === "Student Support"
      ? storedChildren.filter((item) => item.href !== "/appointments")
      : label === "About"
        ? storedChildren.filter((item) => item.href !== "/services" && item.href !== "/success-stories")
        : storedChildren;
    const children = [...(fallback.children ?? []), ...existingChildren, ...(label === "Contact" ? contactExtras : [])]
      .filter((item, index, list) => list.findIndex((candidate) => item.sectionLabel ? candidate.sectionLabel && candidate.label === item.label : !candidate.sectionLabel && candidate.href === item.href) === index);
    return { ...fallback, ...stored, label, ...(label === "Contact" ? { cta: true } : {}), ...(children.length ? { children } : {}) };
  });
}

export function isExternalNavigationHref(href: string) {
  return /^https?:\/\//i.test(href);
}

export function isSafeNavigationHref(href: string) {
  if (isExternalNavigationHref(href)) {
    try {
      const url = new URL(href);
      return (url.protocol === "http:" || url.protocol === "https:") && Boolean(url.hostname) && !url.username && !url.password;
    } catch { return false; }
  }
  return href.startsWith("/") && !href.startsWith("//") && !href.includes("\\");
}

export function normalizeFooterNavigation(data: Record<string, unknown> | null | undefined): FooterNavigationGroup[] | null {
  if (!data || !Array.isArray(data.groups)) return null;
  return data.groups.slice(0, 12).flatMap((value) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) return [];
    const group = value as Record<string, unknown>;
    const label = typeof group.label === "string" ? group.label.trim().slice(0, 80) : "";
    const items = Array.isArray(group.items) ? group.items.slice(0, 60).flatMap((item) => {
      const link = safeLink(item);
      return link ? [link] : [];
    }) : [];
    return label ? [{ label, items }] : [];
  });
}
