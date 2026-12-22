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

type GlobalDestinationCopy = {
  eyebrow?: string; headingLine1?: string; headingLine2?: string; descriptionPrefix?: string;
  primaryLabel?: string; primaryUrl?: string; secondaryLabel?: string; address?: string;
  phoneOne?: string; phoneOneInternational?: string; phoneTwo?: string; phoneTwoInternational?: string;
  originLabel?: string; mapFooterLabel?: string; signature?: string;
};
const defaultCopy: Required<GlobalDestinationCopy> = {
  eyebrow: "PUTALISADAK-29, KATHMANDU · DIRECT EMBASSY & UNIVERSITY CORRIDORS",
  headingLine1: "Ready to Begin Your", headingLine2: "International Journey?",
  descriptionPrefix: "Our advisors help you compare courses, entry requirements and application steps across the destinations Desire supports:",
  primaryLabel: "BOOK FREE COUNSELLING", primaryUrl: "/contact", secondaryLabel: "INQUIRE ON WHATSAPP",
  address: "Putalisadak-29, Kathmandu, Nepal", phoneOne: "01-4513517", phoneOneInternational: "+97714513517",
  phoneTwo: "9841323688", phoneTwoInternational: "+9779841323688",
  originLabel: "ORIGIN: KATHMANDU, NEPAL (27.7172° N, 85.3240° E)", mapFooterLabel: "GEOGRAPHICALLY PROJECTED DESTINATIONS",
  signature: "SEC INTERNATIONAL STUDY CORRIDORS",
};

export default function GlobalDestinations({ content = {} }: { content?: GlobalDestinationCopy }) {
  const copy = { ...defaultCopy, ...content };
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [motionAllowed, setMotionAllowed] = useState(false);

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

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotionAllowed(!preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!inView || !pageVisible || !motionAllowed) return;

    const routes = map.routes.map((route) => ({
      path: document.getElementById(`corridor-path-${route.slug}`) as SVGPathElement | null,
      plane: document.getElementById(`corridor-plane-${route.slug}`) as SVGGElement | null,
    })).filter((route): route is { path: SVGPathElement; plane: SVGGElement } => Boolean(route.path && route.plane));
    if (!routes.length) return;

    const lengths = routes.map(({ path }) => path.getTotalLength());
    const flightDuration = 3600;
    const pauseDuration = 520;
    const loopDuration = flightDuration + pauseDuration;
    const startTime = performance.now();
    let frameId = 0;

    const animate = (now: number) => {
      const elapsed = (now - startTime) % loopDuration;
      const flying = elapsed < flightDuration;

      if (flying) {
        const progress = elapsed / flightDuration;
        const easedProgress = progress < 0.5
          ? 4 * progress ** 3
          : 1 - ((-2 * progress + 2) ** 3) / 2;
        routes.forEach(({ path, plane }, index) => {
          const length = lengths[index];
          const distance = easedProgress * length;
          const point = path.getPointAtLength(distance);
          const tangentStart = path.getPointAtLength(Math.max(0, distance - 2));
          const tangentEnd = path.getPointAtLength(Math.min(length, distance + 2));
          const angle = Math.atan2(tangentEnd.y - tangentStart.y, tangentEnd.x - tangentStart.x) * (180 / Math.PI);

          plane.setAttribute("transform", `translate(${point.x} ${point.y}) rotate(${angle})`);
          plane.setAttribute("opacity", "1");
          path.classList.add("is-flight-active");
        });
      } else {
        routes.forEach(({ path, plane }) => {
          plane.setAttribute("opacity", "0");
          path.classList.remove("is-flight-active");
        });
      }

      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frameId);
      routes.forEach(({ path, plane }) => {
        plane.setAttribute("opacity", "0");
        path.classList.remove("is-flight-active");
      });
    };
  }, [inView, pageVisible, motionAllowed]);

  const animationActive = inView && pageVisible && motionAllowed;

  return (
    <section className={`global-destinations global-corridors${animationActive ? " is-running" : " is-paused"}`} ref={sectionRef} aria-labelledby="global-corridors-heading">
      <div className={`global-corridors-map${animationActive ? " is-running" : " is-paused"}`}>
        <svg className="global-corridors-svg" viewBox={`0 0 ${map.width} ${map.height}`} preserveAspectRatio="xMidYMid meet" role="group" aria-label="Projected map of study destinations and flight corridors from Kathmandu">
          <title>International study corridors from Kathmandu, Nepal</title>
          <desc>Study destinations include {destinationNames.join(", ")}.</desc>
          <image href="/maps/global-destinations.svg" x="0" y="0" width={map.width} height={map.height} preserveAspectRatio="none" aria-hidden="true" />

          {map.routes.map((route, index) => (
            <g key={`route-${route.slug}`} className={`global-corridor-route${priorityDestinationSlugs.has(route.slug) ? " is-featured" : ""}`}>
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

          {map.routes.map((route) => (
            <g id={`corridor-plane-${route.slug}`} key={`plane-${route.slug}`} className="global-corridor-plane" opacity="0" aria-hidden="true">
              <circle className="global-corridor-plane-halo" r="10" />
              <path className="global-corridor-plane-shape" d="M22.4 11.1 13.2 9.2 8.4 3.5c-.6-.8-1.5-1.1-2.1-.7-.5.4-.6 1.2-.3 1.9l2.7 5.4-4.5-.9-2-1.6-1 .9 2.7 4.1v.8l-2.7 4.1 1 .9 2-1.6 4.5-.9L6 21.3c-.3.7-.2 1.5.3 1.9.6.4 1.5.1 2.1-.7l4.8-5.7 9.2-1.9c1-.2 1.6-1 1.6-1.9s-.6-1.7-1.6-1.9Z" transform="translate(-12 -12)" />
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
                key={`destination-${destination.slug}`}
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
          <p className="global-corridors-eyebrow">{copy.eyebrow}</p>
          <h2 id="global-corridors-heading"><span>{copy.headingLine1}</span><strong>{copy.headingLine2}</strong></h2>
          <p className="global-corridors-copy">{copy.descriptionPrefix} {destinationSummary}.</p>
          <div className="global-corridors-actions">
            <a className="global-corridors-button global-corridors-button-red" href={copy.primaryUrl.startsWith("/") && !copy.primaryUrl.startsWith("//") ? copy.primaryUrl : "/contact"} onClick={(event) => {
              if (copy.primaryUrl !== "/contact") return;
              const counsellingTrigger = document.querySelector<HTMLButtonElement>(".counselling-trigger");
              if (!counsellingTrigger) return;
              event.preventDefault();
              counsellingTrigger.click();
            }}>{copy.primaryLabel} <span aria-hidden="true">→</span></a>
            <a className="global-corridors-button global-corridors-button-outline" href={site.whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={15} /> {copy.secondaryLabel}</a>
          </div>
          <div className="global-corridors-contact">
            <span><MapPin size={15} />{copy.address}</span>
            <span><Phone size={15} /><a href={`tel:${copy.phoneOneInternational}`}>{copy.phoneOne}</a><i>/</i><a href={`tel:${copy.phoneTwoInternational}`}>{copy.phoneTwo}</a></span>
          </div>
        </article>
      </div>

      <div className="global-corridors-bottom-bar">
        <div className="global-corridors-bottom-inner">
          <span className="global-corridors-origin-label"><i />{copy.originLabel}</span>
          <span>{destinations.length} {copy.mapFooterLabel}</span>
          <span className="global-corridors-signature">{copy.signature}</span>
        </div>
      </div>
      <p className="sr-only">A world map showing study destination routes from Kathmandu, Nepal to {destinations.map((destination) => `${destination.city}, ${destination.country}`).join(", ")}.</p>
    </section>
  );
}
