export type NavigationLink = { label: string; href: string; prefix?: string; all?: boolean; sectionLabel?: boolean };
export type MainNavigationItem = NavigationLink & { cta?: boolean; panelClass?: "destination-menu" | "small-dropdown"; children?: NavigationLink[] };
export type FooterNavigationGroup = { label: string; items: NavigationLink[] };

function safeLink(value: unknown): NavigationLink | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const item = value as Record<string, unknown>;
  const label = typeof item.label === "string" ? item.label.trim().slice(0, 100) : "";
  const href = typeof item.href === "string" ? item.href.trim().slice(0, 500) : "";
  if (!label) return null;
  if (item.sectionLabel === true) return { label, href: "", sectionLabel: true };
  if (!href.startsWith("/") || href.startsWith("//") || href.includes("\\")) return null;
  return {
    label,
    href,
    ...(typeof item.prefix === "string" ? { prefix: item.prefix.slice(0, 12) } : {}),
    ...(item.all === true ? { all: true } : {}),
  };
}

export function normalizeMainNavigation(data: Record<string, unknown> | null | undefined): MainNavigationItem[] | null {
  if (!data || !Array.isArray(data.items)) return null;
  return data.items.slice(0, 30).flatMap((value) => {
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
    const panelClass = raw.panelClass === "destination-menu" || raw.panelClass === "small-dropdown" ? raw.panelClass : undefined;
    return [{ ...base, ...(raw.cta === true ? { cta: true } : {}), ...(panelClass ? { panelClass } : {}), ...(children.length ? { children } : {}) }];
  });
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
