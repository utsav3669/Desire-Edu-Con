import type { SVGProps } from "react";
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
type TitledSvgGroupProps = SVGProps<SVGGElement> & { title: string };
type CmsBranch = { name: string; address: string; phone: string; internationalPhone: string; email: string; directionsUrl: string };
type OfficeCopy = { eyebrow?: string; heading?: string; headingLead?: string; headingAccent?: string; description?: string; officeEyebrow?: string; officeName?: string; directionsLabel?: string; mapNote?: string; directionsUrl?: string; address?: string; phone?: string; internationalPhone?: string; email?: string };

const map = generatedMap as unknown as NepalMap;
const kathmandu = map.offices.find((office) => office.slug === "kathmandu")!;
const confirmedOffices = map.offices.filter((office) => office.slug === "kathmandu");
const kathmanduDirections = "https://maps.app.goo.gl/cZUoShkdEvpEDvaw6";

export default function OfficeLocations({ branches = [], content = {} }: { branches?: CmsBranch[]; content?: OfficeCopy }) {
  return (
      <section className="office-locations-section" aria-label="Desire Kathmandu head office">
      <div className="shell">
        <SectionHeading
          eyebrow={content.eyebrow ?? "Visit Desire"}
          title={content.heading ?? <>{content.headingLead ?? "Our Kathmandu"} <span className="blue-word">{content.headingAccent ?? "head office."}</span></>}
          copy={content.description ?? "Find the confirmed Dillibazar contact details and directions for Desire Educational Consultancy."}
        />

        <div className="office-location-layout">
          <div className="office-map-panel">
            <div className="office-map-topline"><span>DESIRE / NEPAL</span><span>HEAD OFFICE</span></div>
            <svg className="office-map-svg" viewBox={`0 0 ${map.width} ${map.height}`} role="img" aria-labelledby="office-map-title office-map-description">
              <title id="office-map-title">Desire Educational Consultancy Kathmandu head office</title>
              <desc id="office-map-description">A geographic outline of Nepal with a marker for Desire Educational Consultancy’s confirmed Kathmandu head office.</desc>
              <defs>
                <linearGradient id="office-route-gradient" gradientUnits="userSpaceOnUse" x1={kathmandu.point[0]} y1={kathmandu.point[1]} x2={kathmandu.point[0]} y2={kathmandu.point[1]}>
                  <stop stopColor="#034ea1" />
                  <stop offset="1" stopColor="#ed1f29" />
                </linearGradient>
              </defs>
              <path className="office-map-grid" d={map.gridPath} />
              <path className="office-map-country" d={map.countryPath} />
              {confirmedOffices.map((office) => {
                const description = `${office.city}, Nepal — ${office.designation}${office.precision === "municipality" ? "; city-level marker, not an exact branch pin" : ""}`;
                const titleProps: TitledSvgGroupProps = { title: description };
                return (
                  <g {...titleProps} key={office.slug} className={`office-map-marker office-map-marker-${office.slug}`} transform={`translate(${office.point[0]} ${office.point[1]})`} role="group" aria-label={description}>
                    <circle className="office-map-marker-glow" r="18" />
                    <circle className="office-map-marker-ring" r="7" />
                    <circle className="office-map-marker-dot" r="2.6" />
                    <text className="office-map-label" x="13" y="-12">{office.city}</text>
                    {office.precision === "municipality" && <text className="office-map-label-note" x="13" y="5">CITY-LEVEL MARKER</text>}
                  </g>
                );
              })}
            </svg>
            <div className="office-map-caption"><span><i className="office-legend-kathmandu" />Confirmed head office</span></div>
          </div>

          <div className="office-cards">
            <article className="office-info-card">
              <div className="office-card-topline"><span className="office-card-icon"><MapPin size={18} /></span><span className="office-card-designation">{content.officeEyebrow ?? "HEAD OFFICE"}</span></div>
              <h3>{content.officeName ?? "Kathmandu Office"}</h3>
              <div className="office-card-details">
                <span><MapPin size={15} />{content.address ?? site.address}</span>
                <a href={`tel:${(content.internationalPhone ?? site.internationalPhone).replaceAll(" ", "")}`}><Phone size={15} />{content.phone ?? site.phone}</a>
                <a href={`mailto:${content.email ?? site.email}`}><Mail size={15} />{content.email ?? site.email}</a>
              </div>
              <a className="office-directions-link" href={content.directionsUrl?.startsWith("https://") ? content.directionsUrl : kathmanduDirections} target="_blank" rel="noreferrer">{content.directionsLabel ?? "Get Directions"} <ArrowUpRight size={15} /></a>
            </article>
            {branches.filter((branch) => branch.name && branch.name.toLowerCase() !== "head office").map((branch) => <article className="office-info-card" key={branch.name}>
              <div className="office-card-topline"><span className="office-card-icon"><MapPin size={18} /></span><span className="office-card-designation">BRANCH OFFICE</span></div>
              <h3>{branch.name}</h3>
              <div className="office-card-details">
                {branch.address && <span><MapPin size={15} />{branch.address}</span>}
                {branch.phone && <a href={`tel:${(branch.internationalPhone || branch.phone).replaceAll(" ", "")}`}><Phone size={15} />{branch.phone}</a>}
                {branch.email && <a href={`mailto:${branch.email}`}><Mail size={15} />{branch.email}</a>}
              </div>
              {branch.directionsUrl.startsWith("https://") && <a className="office-directions-link" href={branch.directionsUrl} target="_blank" rel="noreferrer">{content.directionsLabel ?? "Get Directions"} <ArrowUpRight size={15} /></a>}
            </article>)}

          </div>
        </div>
        <p className="office-map-note">{content.mapNote ?? "Only locations with confirmed contact information are shown."}</p>
      </div>
    </section>
  );
}
