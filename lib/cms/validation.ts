export function validateCmsRecord(collection: string, slug: string | null, data: Record<string, unknown>) {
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
      if (typeof link.href !== "string" || !link.href.startsWith("/") || link.href.startsWith("//") || link.href.includes("\\")) throw new Error(`${label} links must use a safe local website path.`);
      if (seen.has(link.href)) throw new Error(`${label} contains a duplicate destination: ${link.href}.`);
      seen.add(link.href);
      if (link.children !== undefined) {
        if (allowSectionLabels) throw new Error("Dropdown links cannot contain another dropdown.");
        checkLinkList(link.children, `${name} dropdown`, true);
      }
    }
  };

  if (slug === "main") {
    if (!Array.isArray(data.items) || data.items.length > 9) throw new Error("Main navigation supports nine primary items. Place additional links inside a dropdown.");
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
