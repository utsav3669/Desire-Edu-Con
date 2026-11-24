export type ImageSource = {
  src: string;
  width: number;
  height: number;
  widths: number[];
};

const imageSources: Record<string, ImageSource> = {
  "/images/hero/cambridge-kings-college.webp": { src: "/images/hero/cambridge-kings-college.webp", width: 3000, height: 4000, widths: [480, 960, 1600] },
  "/images/destinations/usa/new-york-city-skyline.webp": { src: "/images/destinations/usa/new-york-city-skyline.webp", width: 7344, height: 3884, widths: [480, 960, 1600] },
  "/images/destinations/uk/oxford-corpus-christi.webp": { src: "/images/destinations/uk/oxford-corpus-christi.webp", width: 4368, height: 2912, widths: [480, 960, 1600] },
  "/images/destinations/australia/uq-st-lucia-sunset.webp": { src: "/images/destinations/australia/uq-st-lucia-sunset.webp", width: 8192, height: 3312, widths: [480, 960, 1600] },
  "/images/destinations/ireland/trinity-college-dublin.webp": { src: "/images/destinations/ireland/trinity-college-dublin.webp", width: 4608, height: 2184, widths: [480, 960, 1600] },
  "/images/destinations/canada/university-of-toronto.webp": { src: "/images/destinations/canada/university-of-toronto.webp", width: 2816, height: 1584, widths: [480, 960, 1600] },
  "/images/destinations/new-zealand/auckland-clock-tower.webp": { src: "/images/destinations/new-zealand/auckland-clock-tower.webp", width: 3000, height: 4000, widths: [480, 960, 1600] },
  "/images/about/unm-zimmermanlibrary.webp": { src: "/images/about/unm-zimmermanlibrary.webp", width: 1487, height: 909, widths: [480, 960, 1487] },
  "/images/services/laptop-with-notepad.webp": { src: "/images/services/laptop-with-notepad.webp", width: 1080, height: 1080, widths: [480, 960, 1080] },
  "/images/services/financial-data.webp": { src: "/images/services/financial-data.webp", width: 4969, height: 3312, widths: [480, 960, 1600] },
  "/images/services/stethoscope.webp": { src: "/images/services/stethoscope.webp", width: 960, height: 1280, widths: [480, 960] },
  "/images/blog/passport-documents.webp": { src: "/images/blog/passport-documents.webp", width: 4896, height: 3264, widths: [480, 960, 1600] },
  "/images/blog/writing-notebook.webp": { src: "/images/blog/writing-notebook.webp", width: 5760, height: 3840, widths: [480, 960, 1600] },
};

export function getImageSource(src: string): ImageSource | undefined {
  return imageSources[src];
}

export function imageUrl(src: string, width = 1200): string {
  const source = getImageSource(src);
  if (!source) return src;
  const selectedWidth = source.widths.find((candidate) => candidate >= width) ?? source.widths[source.widths.length - 1];
  return src.replace(/\.webp$/, `-${selectedWidth}.webp`);
}

export function imageSrcSet(src: string): string | undefined {
  const source = getImageSource(src);
  if (!source) return undefined;
  return source.widths.map((width) => `${imageUrl(src, width)} ${width}w`).join(", ");
}

export function imageHeight(src: string, width: number): number | undefined {
  const source = getImageSource(src);
  return source ? Math.round((width * source.height) / source.width) : undefined;
}
