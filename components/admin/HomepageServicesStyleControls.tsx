"use client";

type ServicesDesign = {
  maxWidth: number;
  columns: number;
  gap: number;
  radius: number;
  surface: "white" | "soft";
  imageAspect: number;
  titleSize: "responsive" | number;
  bodySize: number;
};

const defaults: ServicesDesign = {
  maxWidth: 1450,
  columns: 3,
  gap: 32,
  radius: 0,
  surface: "white",
  imageAspect: 1.7,
  titleSize: "responsive",
  bodySize: 15,
};

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readDesign(value: string): ServicesDesign {
  try {
    const section = JSON.parse(value) as Record<string, unknown>;
    const raw = isObject(section.design) ? section.design : {};
    return {
      maxWidth: [1160, 1280, 1450, 1600].includes(Number(raw.maxWidth)) ? Number(raw.maxWidth) : defaults.maxWidth,
      columns: [2, 3, 4].includes(Number(raw.columns)) ? Number(raw.columns) : defaults.columns,
      gap: [16, 22, 26, 32, 40].includes(Number(raw.gap)) ? Number(raw.gap) : defaults.gap,
      radius: [0, 8, 14, 20].includes(Number(raw.radius)) ? Number(raw.radius) : defaults.radius,
      surface: raw.surface === "soft" ? "soft" : "white",
      imageAspect: [1.4, 1.62, 1.7, 1.8].includes(Number(raw.imageAspect)) ? Number(raw.imageAspect) : defaults.imageAspect,
      titleSize: raw.titleSize === "responsive" || [18, 20, 22, 24].includes(Number(raw.titleSize)) ? raw.titleSize as ServicesDesign["titleSize"] : defaults.titleSize,
      bodySize: [12, 13, 14, 15, 16].includes(Number(raw.bodySize)) ? Number(raw.bodySize) : defaults.bodySize,
    };
  } catch {
    return defaults;
  }
}

export default function HomepageServicesStyleControls({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const design = readDesign(value);

  function update<K extends keyof ServicesDesign>(key: K, nextValue: ServicesDesign[K]) {
    try {
      const section = JSON.parse(value) as Record<string, unknown>;
      const current = isObject(section.design) ? section.design : {};
      onChange(JSON.stringify({ ...section, design: { ...defaults, ...current, [key]: nextValue } }, null, 2));
    } catch {
      // The structured editor reports invalid JSON and disables saving.
    }
  }

  return <section className="admin-home-services-design" aria-labelledby="admin-home-services-design-title">
    <div className="admin-home-style-heading"><strong id="admin-home-services-design-title">Service card styling</strong><small>Three desktop columns, two on tablet and one on mobile.</small></div>
    <label>Content max width<select value={design.maxWidth} onChange={(event) => update("maxWidth", Number(event.target.value))}><option value={1160}>Compact · 1160 px</option><option value={1280}>Wide · 1280 px</option><option value={1450}>Reference · 1450 px</option><option value={1600}>Extra wide · 1600 px</option></select></label>
    <label>Desktop columns<select value={design.columns} onChange={(event) => update("columns", Number(event.target.value))}><option value={2}>2 columns</option><option value={3}>3 columns</option><option value={4}>4 columns</option></select></label>
    <label>Card spacing<select value={design.gap} onChange={(event) => update("gap", Number(event.target.value))}><option value={16}>Compact · 16 px</option><option value={22}>Close · 22 px</option><option value={26}>Balanced · 26 px</option><option value={32}>Reference · 32 px</option><option value={40}>Extra wide · 40 px</option></select></label>
    <label>Corner radius<select value={design.radius} onChange={(event) => update("radius", Number(event.target.value))}><option value={0}>Square</option><option value={8}>Soft · 8 px</option><option value={14}>Rounded · 14 px</option><option value={20}>Round · 20 px</option></select></label>
    <label>Card background<select value={design.surface} onChange={(event) => update("surface", event.target.value as ServicesDesign["surface"])}><option value="white">White</option><option value="soft">Soft blue</option></select></label>
    <label>Image shape<select value={design.imageAspect} onChange={(event) => update("imageAspect", Number(event.target.value))}><option value={1.4}>Taller · 1.4:1</option><option value={1.62}>Large · 1.62:1</option><option value={1.7}>Reference · 1.7:1</option><option value={1.8}>Wider · 1.8:1</option></select></label>
    <label>Card title size<select value={design.titleSize} onChange={(event) => update("titleSize", event.target.value === "responsive" ? "responsive" : Number(event.target.value))}><option value="responsive">Responsive · 20–24 px</option><option value={18}>18 px</option><option value={20}>20 px</option><option value={22}>22 px</option><option value={24}>24 px</option></select></label>
    <label>Description size<select value={design.bodySize} onChange={(event) => update("bodySize", Number(event.target.value))}><option value={12}>12 px</option><option value={13}>13 px</option><option value={14}>14 px</option><option value={15}>Default · 15 px</option><option value={16}>16 px</option></select></label>
  </section>;
}
