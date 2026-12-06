import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import generatedMap from "@/lib/generated-nepal-office-map.json";
import { site } from "@/lib/content";

type Office = {
  slug: string;
  city: string;
  designation: string;
  coordinates: [number, number];
  precision: "office" | "municipality";
  point: [number, number];
};
type NepalMap = {
  width: number;
  height: number;
  countryPath: string;
  gridPath: string;
  routePath: string;
  offices: Office[];
};

const map = generatedMap as unknown as NepalMap;
const kathmandu = map.offices.find((office) => office.slug === "kathmandu")!;
const itahari = map.offices.find((office) => office.slug === "itahari")!;
const kathmanduDirections = "https://maps.app.goo.gl/cZUoShkdEvpEDvaw6";

export default function OfficeLocations() {
  return (
    <section className="office-locations-section" aria-label="Our Offices Across Nepal">
      <div className="shell">
        <SectionHeading
          eyebrow="Our locations"
          title={<>Our Offices Across <span className="blue-word">Nepal.</span></>}
          copy="Visit our Kathmandu head office or Itahari branch. Find confirmed contact details below, with the Itahari address awaiting confirmation."
        />

        <div className="office-location-layout">
          <div className="office-map-panel">
            <div className="office-map-topline"><span>DESIRE / NEPAL</span><span>2 LOCATIONS</span></div>
            <svg className="office-map-svg" viewBox={`0 0 ${map.width} ${map.height}`} role="img" aria-labelledby="office-map-title office-map-description">
              <title id="office-map-title">Desire Educational Consultancy offices in Nepal</title>
              <desc id="office-map-description">A geographic outline of Nepal connecting Desire’s Kathmandu head office with an approximate city-level marker for Itahari. The exact Itahari branch address is not yet available.</desc>
              <defs>
                <linearGradient id="office-route-gradient" gradientUnits="userSpaceOnUse" x1={kathmandu.point[0]} y1={kathmandu.point[1]} x2={itahari.point[0]} y2={itahari.point[1]}>
                  <stop stopColor="#034ea1" />
                  <stop offset="1" stopColor="#ed1f29" />
                </linearGradient>
              </defs>
              <path className="office-map-grid" d={map.gridPath} />
              <path className="office-map-country" d={map.countryPath} />
              <path className="office-map-route" d={map.routePath} />
              {map.offices.map((office) => (
                <g key={office.slug} className={`office-map-marker office-map-marker-${office.slug}`} transform={`translate(${office.point[0]} ${office.point[1]})`}>
                  <title>{office.city}, Nepal — {office.designation}{office.precision === "municipality" ? "; city-level marker, not an exact branch pin" : ""}</title>
                  <circle className="office-map-marker-glow" r="18" />
                  <circle className="office-map-marker-ring" r="7" />
                  <circle className="office-map-marker-dot" r="2.6" />
                  <text className="office-map-label" x="13" y="-12">{office.city}</text>
                  {office.precision === "municipality" && <text className="office-map-label-note" x="13" y="5">CITY-LEVEL MARKER</text>}
                </g>
              ))}
            </svg>
            <div className="office-map-caption"><span><i className="office-legend-kathmandu" />Head Office</span><span><i className="office-legend-itahari" />Branch city</span></div>
          </div>

          <div className="office-cards">
            <article className="office-info-card">
              <div className="office-card-topline"><span className="office-card-icon"><MapPin size={18} /></span><span className="office-card-designation">HEAD OFFICE</span></div>
              <h3>Kathmandu Office</h3>
              <div className="office-card-details">
                <span><MapPin size={15} />{site.address}</span>
                <a href={`tel:${site.internationalPhone.replaceAll(" ", "")}`}><Phone size={15} />{site.phone}</a>
                <a href={`mailto:${site.email}`}><Mail size={15} />{site.email}</a>
              </div>
              <a className="office-directions-link" href={kathmanduDirections} target="_blank" rel="noreferrer">Get Directions <ArrowUpRight size={15} /></a>
            </article>

            <article className="office-info-card office-info-card-pending">
              <div className="office-card-topline"><span className="office-card-icon"><MapPin size={18} /></span><span className="office-card-designation">BRANCH OFFICE</span></div>
              <h3>Itahari Branch</h3>
              <div className="office-card-details">
                <span><MapPin size={15} />Itahari, Nepal</span>
                <span className="office-pending-detail">Branch address pending confirmation</span>
                <span className="office-pending-detail">Branch phone pending confirmation</span>
              </div>
              <span className="office-directions-pending" aria-disabled="true">Directions link pending verified branch address</span>
            </article>
          </div>
        </div>
        <p className="office-map-note">The Itahari map marker identifies the municipality area, not a verified branch address. Address, phone and directions will be added once confirmed.</p>
      </div>
    </section>
  );
}
