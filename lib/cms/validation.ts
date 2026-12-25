import { isSafeNavigationHref } from "@/lib/cms/navigation";

export function validateCmsRecord(collection: string, slug: string | null, data: Record<string, unknown>, status?: string) {
  if (collection !== "navigation") return;
  const checkLinkList = (value: unknown, label: string, allowSectionLabels = false) => {
    if (!Array.isArray(value)) throw new Error(`${label} must be a list.`);
    if (value.length > 60) throw new Error(`${label} cannot contain more than 60 links.`);
    const seen = new Set<string>();
    for (const item of value) {
      if (!item || typeof item !== "object" || Array.isArray(item)) throw new Error(`${label} contains an invalid link.`);
      const link = item as Record<string, unknown>;
      const name = typeof link.label === "string" ? link.label.trim() : "";
      if (!name || name.length > 100) throw new Error(`${label} needs a label of 1–100 characters.`);
      if (link.sectionLabel === true && allowSectionLabels) continue;
      if (typeof link.href !== "string" || !isSafeNavigationHref(link.href)) throw new Error(`${label} links must use a valid website path or an HTTP(S) URL.`);
      if (link.visible !== undefined && typeof link.visible !== "boolean") throw new Error(`${label} visibility must be enabled or disabled.`);
      if (link.targetBlank !== undefined && typeof link.targetBlank !== "boolean") throw new Error(`${label} tab behavior must be enabled or disabled.`);
      if (seen.has(link.href)) throw new Error(`${label} contains a duplicate destination: ${link.href}.`);
      seen.add(link.href);
      if (link.children !== undefined) {
        if (allowSectionLabels) throw new Error("Dropdown links cannot contain another dropdown.");
        checkLinkList(link.children, `${name} dropdown`, true);
      }
    }
  };

  if (slug === "main") {
    if (status && status !== "published") throw new Error("The primary navigation must remain published. Save draft changes locally until they are ready to publish.");
    if (data.navigationVersion !== 2) throw new Error("The main navigation must use the current editable navigation format.");
    if (!Array.isArray(data.items) || data.items.length < 1 || data.items.length > 9) throw new Error("Main navigation supports up to nine primary items. Place additional links inside a dropdown.");
    const home = data.items[0] as Record<string, unknown>;
    if (home?.label !== "Home" || home?.href !== "/" || home?.visible === false || Array.isArray(home?.children) && home.children.length) throw new Error("Home must remain the first, visible main navigation item and link to /.");
    if (data.items.slice(1).some((item) => item && typeof item === "object" && !Array.isArray(item) && ((item as Record<string, unknown>).href === "/" || String((item as Record<string, unknown>).label).trim().toLocaleLowerCase() === "home"))) throw new Error("Home can only appear once in the main navigation.");
    checkLinkList(data.items, "Main navigation");
    for (const item of data.items) {
      const link = item as Record<string, unknown>;
      if (link.panelClass !== undefined && link.panelClass !== "destination-menu" && link.panelClass !== "small-dropdown") throw new Error("Choose a supported dropdown style.");
    }
  } else if (slug === "footer") {
    if (!Array.isArray(data.groups) || data.groups.length > 12) throw new Error("Footer navigation supports up to 12 columns.");
    const groupLabels = new Set<string>();
    for (const rawGroup of data.groups) {
      if (!rawGroup || typeof rawGroup !== "object" || Array.isArray(rawGroup)) throw new Error("Footer navigation contains an invalid column.");
      const group = rawGroup as Record<string, unknown>;
      const label = typeof group.label === "string" ? group.label.trim() : "";
      if (!label || label.length > 80) throw new Error("Footer columns need a label of 1–80 characters.");
      if (groupLabels.has(label.toLocaleLowerCase())) throw new Error(`Footer navigation has duplicate columns named ${label}.`);
      groupLabels.add(label.toLocaleLowerCase());
      checkLinkList(group.items, `${label} footer links`);
    }
  }
}
