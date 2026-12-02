export type ImageSource = {
  src: string;
  width: number;
  height: number;
  widths: number[];
};

const imageSources: Record<string, ImageSource> = {
  "/images/destinations/usa/new-york-city-skyline.webp": { src: "/images/destinations/usa/new-york-city-skyline.webp", width: 7344, height: 3884, widths: [480, 960, 1600] },
  "/images/destinations/uk/oxford-corpus-christi.webp": { src: "/images/destinations/uk/oxford-corpus-christi.webp", width: 4368, height: 2912, widths: [480, 960, 1600] },
  "/images/destinations/australia/uq-st-lucia-sunset.webp": { src: "/images/destinations/australia/uq-st-lucia-sunset.webp", width: 8192, height: 3312, widths: [480, 960, 1600] },
  "/images/destinations/ireland/trinity-college-dublin.webp": { src: "/images/destinations/ireland/trinity-college-dublin.webp", width: 4608, height: 2184, widths: [480, 960, 1600] },
  "/images/destinations/canada/university-of-toronto.webp": { src: "/images/destinations/canada/university-of-toronto.webp", width: 2816, height: 1584, widths: [480, 960, 1600] },
  "/images/destinations/new-zealand/auckland-clock-tower.webp": { src: "/images/destinations/new-zealand/auckland-clock-tower.webp", width: 3000, height: 4000, widths: [480, 960, 1600] },
  "/images/hero/india-university-campus-poster.webp": { src: "/images/hero/india-university-campus-poster.webp", width: 3840, height: 2160, widths: [480, 960, 1600] },
  "/images/about/tribhuvan-library.webp": { src: "/images/about/tribhuvan-library.webp", width: 5184, height: 3456, widths: [480, 960, 1600] },
  "/images/about/advising-session.webp": { src: "/images/about/advising-session.webp", width: 5184, height: 3456, widths: [480, 960, 1600] },
  "/images/services/laptop-with-notepad.webp": { src: "/images/services/laptop-with-notepad.webp", width: 1080, height: 1080, widths: [480, 960, 1080] },
  "/images/services/admission-counselling.webp": { src: "/images/services/admission-counselling.webp", width: 2400, height: 1455, widths: [480, 960, 1600] },
  "/images/services/test-preparation.webp": { src: "/images/services/test-preparation.webp", width: 5184, height: 3456, widths: [480, 960, 1600] },
  "/images/services/scholarship-guidance.webp": { src: "/images/services/scholarship-guidance.webp", width: 1800, height: 1200, widths: [480, 960, 1600] },
  "/images/services/application-assistance.webp": { src: "/images/services/application-assistance.webp", width: 2400, height: 1455, widths: [480, 960, 1600] },
  "/images/services/financial-data.webp": { src: "/images/services/financial-data.webp", width: 4969, height: 3312, widths: [480, 960, 1600] },
  "/images/services/stethoscope.webp": { src: "/images/services/stethoscope.webp", width: 960, height: 1280, widths: [480, 960] },
  "/images/blog/study-destination.webp": { src: "/images/blog/study-destination.webp", width: 1800, height: 2700, widths: [480, 960, 1600] },
  "/images/blog/document-checklist.webp": { src: "/images/blog/document-checklist.webp", width: 1800, height: 1200, widths: [480, 960, 1600] },
  "/images/blog/english-test-preparation.webp": { src: "/images/blog/english-test-preparation.webp", width: 2400, height: 1667, widths: [480, 960, 1600] },
  "/images/blog/scholarship-search.webp": { src: "/images/blog/scholarship-search.webp", width: 1800, height: 1200, widths: [480, 960, 1600] },
  "/images/blog/personal-statement.webp": { src: "/images/blog/personal-statement.webp", width: 1800, height: 2700, widths: [480, 960, 1600] },
  "/images/blog/student-visa-preparation.webp": { src: "/images/blog/student-visa-preparation.webp", width: 1800, height: 1200, widths: [480, 960, 1600] },
  "/images/blog/university-research.webp": { src: "/images/blog/university-research.webp", width: 2400, height: 1667, widths: [480, 960, 1600] },
  "/images/blog/first-counselling.webp": { src: "/images/blog/first-counselling.webp", width: 1800, height: 1200, widths: [480, 960, 1600] },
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
