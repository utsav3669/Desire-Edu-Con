import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { geoGraticule, geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";

const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const configPath = resolve(root, "lib/office-locations.json");
const outputPath = resolve(root, "lib/generated-nepal-office-map.json");
const topology = require("world-atlas/countries-50m.json");
// Kathmandu uses the existing official Google Maps pin; Itahari uses the municipal-area coordinate published at openadmindata.org, not a branch address.
const locations = JSON.parse(await readFile(configPath, "utf8"));
const nepalGeometry = topology.objects.countries.geometries.find((country) => String(country.id).padStart(3, "0") === "524");

if (!nepalGeometry) throw new Error("Nepal was not found in the Natural Earth country data.");

const nepal = feature(topology, nepalGeometry);
const width = 1200;
const height = 700;
const projection = geoMercator().fitExtent([[64, 54], [width - 64, height - 54]], nepal);
const path = geoPath(projection);
const offices = locations.map((location) => ({
  ...location,
  point: projection(location.coordinates).map((value) => Number(value.toFixed(2))),
}));
const headOffice = offices.find((office) => office.slug === "kathmandu");
const branchOffice = offices.find((office) => office.slug === "itahari");
if (!headOffice || !branchOffice) throw new Error("Both Kathmandu and Itahari map points are required.");

const [startX, startY] = headOffice.point;
const [endX, endY] = branchOffice.point;
const control = [(startX + endX) / 2, Math.min(startY, endY) - 42];
const routePath = `M${startX.toFixed(2)},${startY.toFixed(2)} Q${control[0].toFixed(2)},${control[1].toFixed(2)} ${endX.toFixed(2)},${endY.toFixed(2)}`;
const gridPath = path(geoGraticule().extent([[79, 25], [89, 31]]).step([2, 1])());

const mapData = {
  width,
  height,
  projection: "geoMercator",
  countryPath: path(nepal),
  gridPath,
  routePath,
  offices,
};

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(mapData)}\n`, "utf8");
console.log(`Generated the Natural Earth Nepal map and ${offices.length} projected office markers in ${outputPath}`);
