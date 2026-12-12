import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { geoGraticule, geoMercator, geoPath } from "d3-geo";
import { feature, merge } from "topojson-client";

const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const configPath = resolve(root, "lib/global-destinations.json");
const outputPath = resolve(root, "lib/generated-global-map.json");
const svgOutputPath = resolve(root, "public/maps/global-destinations.svg");
// The 110m atlas keeps the rendered map light while preserving country outlines
// at the display size used by the site.
const topology = require("world-atlas/countries-110m.json");
const destinations = JSON.parse(await readFile(configPath, "utf8"));
const origin = destinations.find((place) => place.kind === "origin");
const countries = topology.objects.countries.geometries.filter((country) => String(country.id).padStart(3, "0") !== "010");
const land = merge(topology, countries);
const width = 1680;
const height = 960;
const projection = geoMercator().rotate([-11, 0]).fitExtent([[38, 34], [width - 38, height - 34]], land);
const path = geoPath(projection);
const projectedOrigin = projection(origin.coordinates);

const countryPaths = countries.map((country) => ({
  id: String(country.id),
  d: path(feature(topology, country)) ?? "",
  nepal: String(country.id).padStart(3, "0") === "524",
})).filter((country) => country.d.length > 0);
const nepalPath = countryPaths.find((country) => country.nepal);
const orderedCountryPaths = [...countryPaths.filter((country) => !country.nepal), ...(nepalPath ? [nepalPath] : [])];

const routes = destinations.filter((place) => place.kind === "destination").map((place) => {
  const end = projection(place.coordinates);
  const dx = end[0] - projectedOrigin[0];
  // Keep both control points on the same horizontal tangent for one clean arc.
  // arcHeight is the rise above the northernmost endpoint, in projected pixels.
  const arcCrown = Math.min(projectedOrigin[1], end[1]) - place.arcHeight;
  const controlY = (8 * arcCrown - projectedOrigin[1] - end[1]) / 6;
  const controlOne = [projectedOrigin[0] + dx * 0.32, controlY];
  const controlTwo = [projectedOrigin[0] + dx * 0.68, controlY];
  const d = `M${projectedOrigin[0].toFixed(2)},${projectedOrigin[1].toFixed(2)} C${controlOne[0].toFixed(2)},${controlOne[1].toFixed(2)} ${controlTwo[0].toFixed(2)},${controlTwo[1].toFixed(2)} ${end[0].toFixed(2)},${end[1].toFixed(2)}`;
  const pointAt = (progress) => {
    const inverse = 1 - progress;
    return [
      inverse ** 3 * projectedOrigin[0] + 3 * inverse ** 2 * progress * controlOne[0] + 3 * inverse * progress ** 2 * controlTwo[0] + progress ** 3 * end[0],
      inverse ** 3 * projectedOrigin[1] + 3 * inverse ** 2 * progress * controlOne[1] + 3 * inverse * progress ** 2 * controlTwo[1] + progress ** 3 * end[1],
    ];
  };
  let length = 0;
  let previous = pointAt(0);
  for (let index = 1; index <= 100; index += 1) {
    const current = pointAt(index / 100);
    length += Math.hypot(current[0] - previous[0], current[1] - previous[1]);
    previous = current;
  }

  return {
    slug: place.slug,
    d,
    length: Number(length.toFixed(2)),
    start: projectedOrigin.map((value) => Number(value.toFixed(2))),
    end: end.map((value) => Number(value.toFixed(2))),
  };
});

const gridPath = path(geoGraticule().extent([[-180, -78], [180, 78]]).step([30, 30])());
const mapData = {
  width,
  height,
  projection: "geoMercator",
  rotation: [-11, 0],
  gridPath,
  origin: { coordinates: origin.coordinates, point: projectedOrigin.map((value) => Number(value.toFixed(2))) },
  routes,
};

const countryLayer = orderedCountryPaths.map(({ d, nepal }) => `<path d="${d}" fill="#0c1e36" stroke="${nepal ? "#ed1f29" : "#203a5b"}" stroke-width="${nepal ? "1.6" : ".8"}" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`).join("");
const svgMap = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none"><path d="${gridPath}" fill="none" stroke="#8ca6c7" stroke-width=".8" stroke-dasharray="3 18" stroke-linecap="butt" opacity=".11" vector-effect="non-scaling-stroke"/>${countryLayer}<path d="${gridPath}" fill="none" stroke="#034ea1" stroke-width=".8" stroke-dasharray="3 18" stroke-linecap="butt" opacity=".05" vector-effect="non-scaling-stroke"/></svg>`;

await mkdir(dirname(outputPath), { recursive: true });
await mkdir(dirname(svgOutputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(mapData)}\n`, "utf8");
await writeFile(svgOutputPath, `${svgMap}\n`, "utf8");
console.log(`Generated ${countryPaths.length} country shapes and ${routes.length} projected routes using geoMercator in ${svgOutputPath}`);
