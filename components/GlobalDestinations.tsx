"use client";

import { useEffect, useRef, useState } from "react";
import type { SVGProps } from "react";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import destinationConfig from "@/lib/global-destinations.json";
import generatedMap from "@/lib/generated-global-map.json";
import { site } from "@/lib/content";

type Destination = {
  kind: "destination";
  slug: string;
  country: string;
  city: string;
  coordinates: [number, number];
  arcHeight: number;
};
type Origin = { kind: "origin"; name: string; coordinates: [number, number] };
type Route = { slug: string; d: string; length: number; start: [number, number]; end: [number, number] };
type MapData = { width: number; height: number; gridPath: string; origin: { point: [number, number] }; routes: Route[] };
type TitledSvgGroupProps = SVGProps<SVGGElement> & { title: string };

const config = destinationConfig as Array<Origin | Destination>;
const origin = config.find((place): place is Origin => place.kind === "origin")!;
const destinations = config.filter((place): place is Destination => place.kind === "destination");
const map = generatedMap as unknown as MapData;
const routeBySlug = new Map(map.routes.map((route) => [route.slug, route]));
const destinationNames = destinations.map((destination) => destination.country);
const priorityDestinationSlugs = new Set(["usa", "new-zealand"]);
const destinationSummary = destinationNames.length > 1
  ? `${destinationNames.slice(0, -1).join(", ")}, and ${destinationNames[destinationNames.length - 1]}`
  : destinationNames[0] ?? "our destinations";

export default function GlobalDestinations() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.08 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const update = () => setPageVisible(document.visibilityState === "visible");
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  return (
    <section className={`global-destinations global-corridors${inView && pageVisible ? " is-running" : " is-paused"}`} ref={sectionRef} aria-labelledby="global-corridors-heading">
      <div className={`global-corridors-map${inView && pageVisible ? " is-running" : " is-paused"}`}>
        <svg className="global-corridors-svg" viewBox={`0 0 ${map.width} ${map.height}`} preserveAspectRatio="xMidYMid meet" role="group" aria-label="Projected map of study destinations and flight corridors from Kathmandu">
          <title>International study corridors from Kathmandu, Nepal</title>
          <desc>Study destinations include {destinationNames.join(", ")}.</desc>
          <image href="/maps/global-destinations.svg" x="0" y="0" width={map.width} height={map.height} preserveAspectRatio="none" aria-hidden="true" />

          {map.routes.map((route, index) => (
            <g key={route.slug} className={`global-corridor-route${priorityDestinationSlugs.has(route.slug) ? " is-featured" : ""}`}>
              <path
                id={`corridor-path-${route.slug}`}
                className="global-corridor-route-dashes"
                d={route.d}
                fill="none"
                stroke="var(--corridor-route)"
                strokeWidth="1.25"
                strokeLinecap="butt"
                strokeDasharray="3 9"
                strokeDashoffset={index % 2 ? "6" : "0"}
                vectorEffect="non-scaling-stroke"
                aria-hidden="true"
              />
            </g>
          ))}

          <g className="global-origin-pin" transform={`translate(${map.origin.point[0]} ${map.origin.point[1]})`} aria-label="Origin: Kathmandu, Nepal">
            <g className="global-origin-visual">
              <circle className="global-origin-ring" r="17" />
              <circle className="global-origin-dot" r="5.5" />
            </g>
            <text x="15" y="-14">Kathmandu, Nepal</text>
          </g>

          {destinations.map((destination) => {
            const route = routeBySlug.get(destination.slug);
            if (!route) return null;
            const titleProps: TitledSvgGroupProps = { title: `${destination.city}, ${destination.country}` };
            return (
              <g
                {...titleProps}
                key={destination.slug}
                className={`global-corridor-pin${priorityDestinationSlugs.has(destination.slug) ? " is-featured" : ""}`}
                transform={`translate(${route.end[0]} ${route.end[1]})`}
                tabIndex={0}
                aria-label={`${destination.city}, ${destination.country}`}
              >
                {priorityDestinationSlugs.has(destination.slug) && <circle className="global-corridor-feature-halo" cy="-9" r="10" />}
                <g className="global-corridor-pin-visual">
                  <path className="global-corridor-pin-shape" d="M0 0C-2.8-3.8-8-9.2-8-13.3a8 8 0 1 1 16 0C8-9.2 2.8-3.8 0 0Z" />
                  <circle className="global-corridor-pin-center" cy="-13.3" r="2.6" />
                </g>
                <text className="global-corridor-label" x="12" y="-15">{destination.slug === "usa" ? "USA" : destination.country}</text>
              </g>
            );
          })}

        </svg>
      </div>

      <div className="global-corridors-content">
        <div className="global-corridors-mobile-destinations" aria-label="Destinations served from Kathmandu">
          {destinations.map((destination) => <span key={destination.slug}>{destination.city} · {destination.country}</span>)}
        </div>

        <article className="global-corridors-card">
          <p className="global-corridors-eyebrow">PUTALISADAK-29, KATHMANDU <span>•</span> DIRECT EMBASSY &amp; UNIVERSITY CORRIDORS</p>
          <h2 id="global-corridors-heading"><span>Ready to Begin Your</span><strong>International Journey?</strong></h2>
          <p className="global-corridors-copy">Our advisors help you compare courses, entry requirements and application steps across the destinations Desire supports: {destinationSummary}.</p>
          <div className="global-corridors-actions">
            <a className="global-corridors-button global-corridors-button-red" href="/contact">BOOK FREE COUNSELLING <span aria-hidden="true">→</span></a>
            <a className="global-corridors-button global-corridors-button-outline" href={site.whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={15} /> INQUIRE ON WHATSAPP</a>
          </div>
          <div className="global-corridors-contact">
            <span><MapPin size={15} />Putalisadak-29, Kathmandu, Nepal</span>
            <span><Phone size={15} /><a href="tel:+97714513517">01-4513517</a><i>/</i><a href="tel:+9779841323688">9841323688</a></span>
          </div>
        </article>
      </div>

      <div className="global-corridors-bottom-bar">
        <div className="global-corridors-bottom-inner">
          <span className="global-corridors-origin-label"><i />ORIGIN: KATHMANDU, NEPAL (27.7172° N, 85.3240° E)</span>
          <span>{destinations.length} GEOGRAPHICALLY PROJECTED DESTINATIONS</span>
          <span className="global-corridors-signature">SEC INTERNATIONAL STUDY CORRIDORS</span>
        </div>
      </div>
      <p className="sr-only">A world map showing study destination routes from Kathmandu, Nepal to {destinations.map((destination) => `${destination.city}, ${destination.country}`).join(", ")}.</p>
    </section>
  );
}
