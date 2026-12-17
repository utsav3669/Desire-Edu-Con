"use client";

import { useEffect, useRef, useState } from "react";
import { imageSrcSet } from "@/lib/images";

const defaultClips = [
  "/assets/hero-video/india-university-campus.mp4",
  "/assets/hero-video/study-together.mp4",
  "/assets/hero-video/graduation-cap-toss.mp4",
  "/assets/hero-video/students-campus-life.mp4",
  "/assets/hero-video/students-library.mp4",
  "/assets/hero-video/university-classroom.mp4",
];
const defaultPoster = "/images/hero/india-university-campus-poster.webp";

const FADE_SECONDS = 1.5;
type Layer = 0 | 1;
type Pair = [number, number];
type BrokenPair = [boolean, boolean];

function nextPlayableIndex(after: number, unavailable: Set<number>, exclude = -1, clipCount = defaultClips.length) {
  for (let step = 1; step <= clipCount; step += 1) {
    const candidate = (after + step) % clipCount;
    if (!unavailable.has(candidate) && candidate !== exclude) return candidate;
  }
  return -1;
}

export default function HeroVideoBackground({ staticOnly = false, playWhenVisible = false, clips, poster: posterOverride }: { staticOnly?: boolean; playWhenVisible?: boolean; clips?: string[]; poster?: string }) {
  const videoSources = clips?.filter((clip) => typeof clip === "string" && ((clip.startsWith("/") && !clip.startsWith("//")) || clip.startsWith("https://"))) ?? defaultClips;
  const activeSources = videoSources.length ? videoSources : defaultClips;
  const poster = posterOverride?.startsWith("/") || posterOverride?.startsWith("https://") ? posterOverride : defaultPoster;
  const posterSet = poster.startsWith("/") ? imageSrcSet(poster) : undefined;
  const [isInView, setIsInView] = useState(!playWhenVisible);
  const [motionEnabled, setMotionEnabled] = useState(false);
  const [slotIndexes, setSlotIndexes] = useState<Pair>([0, 1]);
  const [activeLayer, setActiveLayer] = useState<Layer>(0);
  const [brokenLayers, setBrokenLayers] = useState<BrokenPair>([false, false]);
  const [posterVisible, setPosterVisible] = useState(true);
  const videos = useRef<[HTMLVideoElement | null, HTMLVideoElement | null]>([null, null]);
  const indexesRef = useRef<Pair>([0, 1]);
  const activeLayerRef = useRef<Layer>(0);
  const activeClipRef = useRef(0);
  const unavailable = useRef(new Set<number>());
  const brokenRef = useRef<BrokenPair>([false, false]);
  const transitioning = useRef(false);
  const pendingLayer = useRef<Layer | null>(null);
  const recoveryClip = useRef(-1);
  const transitionTimer = useRef<number | null>(null);
  const container = useRef<HTMLDivElement | null>(null);

  const markBroken = (layer: Layer, broken: boolean) => {
    const next: BrokenPair = [...brokenRef.current];
    next[layer] = broken;
    brokenRef.current = next;
    setBrokenLayers(next);
  };

  const replaceSlot = (layer: Layer, clipIndex: number) => {
    const next: Pair = [...indexesRef.current];
    next[layer] = clipIndex;
    indexesRef.current = next;
    markBroken(layer, false);
    setSlotIndexes(next);
  };

  const finishTransition = () => {
    if (!transitioning.current || pendingLayer.current === null) return;

    const incoming = pendingLayer.current;
    const outgoing = (1 - incoming) as Layer;
    const incomingClip = indexesRef.current[incoming];
    videos.current[outgoing]?.pause();
    activeLayerRef.current = incoming;
    activeClipRef.current = incomingClip;
    pendingLayer.current = null;
    transitioning.current = false;
    recoveryClip.current = -1;
    setActiveLayer(incoming);
    setPosterVisible(false);

    const preloadIndex = nextPlayableIndex(incomingClip, unavailable.current, -1, activeSources.length);
    if (preloadIndex >= 0) replaceSlot(outgoing, preloadIndex);
  };

  const startTransition = (incoming: Layer) => {
    if (transitioning.current) return;
    const clipIndex = indexesRef.current[incoming];
    const video = videos.current[incoming];
    if (clipIndex < 0 || unavailable.current.has(clipIndex) || !video) return;
    if (video.readyState < 2) {
      video.preload = "auto";
      video.load();
      return;
    }

    video.muted = true;
    video.currentTime = 0;
    video.play().then(() => {
      if (transitioning.current) return;
      transitioning.current = true;
      pendingLayer.current = incoming;
      markBroken(incoming, false);
      setActiveLayer(incoming);
      if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
      transitionTimer.current = window.setTimeout(finishTransition, Math.round(FADE_SECONDS * 1000) + 150);
    }).catch(() => handleVideoError(incoming));
  };

  const handleVideoError = (layer: Layer) => {
    const clipIndex = indexesRef.current[layer];
    if (clipIndex < 0 || unavailable.current.has(clipIndex)) return;

    unavailable.current.add(clipIndex);
    markBroken(layer, true);
    if (pendingLayer.current === layer) {
      transitioning.current = false;
      pendingLayer.current = null;
      if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
      setActiveLayer(activeLayerRef.current);
      setPosterVisible(true);
    }

    if (layer === activeLayerRef.current) {
      if (transitioning.current && pendingLayer.current !== null) return;
      setPosterVisible(true);
      const candidate = nextPlayableIndex(clipIndex, unavailable.current, -1, activeSources.length);
      if (candidate >= 0) {
        recoveryClip.current = candidate;
        const incomingLayer = (1 - layer) as Layer;
        const incomingVideo = videos.current[incomingLayer];
        if (indexesRef.current[incomingLayer] === candidate && incomingVideo && incomingVideo.readyState >= 2) {
          startTransition(incomingLayer);
        } else {
          replaceSlot(incomingLayer, candidate);
        }
      }
      return;
    }

    const candidate = nextPlayableIndex(clipIndex, unavailable.current, activeClipRef.current, activeSources.length);
    if (candidate >= 0) replaceSlot(layer, candidate);
  };

  const handleCanPlay = (layer: Layer) => {
    markBroken(layer, false);
    const video = videos.current[layer];
    if (!video) return;

    if (layer === activeLayerRef.current) {
      video.play().then(() => setPosterVisible(false)).catch(() => setPosterVisible(true));
      return;
    }

    const activeVideo = videos.current[activeLayerRef.current];
    const needsRecovery = indexesRef.current[layer] === recoveryClip.current;
    const endingSoon = activeVideo && (activeVideo.ended || activeVideo.duration - activeVideo.currentTime <= FADE_SECONDS);
    if (needsRecovery || endingSoon) startTransition(layer);
  };

  const handleTimeUpdate = (layer: Layer) => {
    if (layer !== activeLayerRef.current || transitioning.current) return;
    const activeVideo = videos.current[layer];
    const upcomingLayer = (1 - layer) as Layer;
    if (!activeVideo) return;

    const endingSoon = activeVideo.ended || activeVideo.duration - activeVideo.currentTime <= FADE_SECONDS;
    if (!endingSoon) return;

    if (!brokenRef.current[upcomingLayer]) {
      startTransition(upcomingLayer);
      return;
    }

    const candidate = nextPlayableIndex(activeClipRef.current, unavailable.current, activeClipRef.current, activeSources.length);
    if (candidate >= 0) replaceSlot(upcomingLayer, candidate);
    else {
      activeVideo.currentTime = 0;
      activeVideo.play().catch(() => setPosterVisible(true));
    }
  };

  useEffect(() => {
    if (!playWhenVisible) return;
    const element = container.current;
    if (!element) return;
    if (!("IntersectionObserver" in window)) {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting), { rootMargin: "100px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, [playWhenVisible]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => {
      const enabled = !staticOnly && !preference.matches && (!playWhenVisible || isInView);
      setMotionEnabled(enabled);
      if (!enabled) {
        videos.current.forEach((video) => video?.pause());
        setPosterVisible(true);
        transitioning.current = false;
        pendingLayer.current = null;
        if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
      } else {
        unavailable.current.clear();
        indexesRef.current = [0, 1];
        activeLayerRef.current = 0;
        activeClipRef.current = 0;
        brokenRef.current = [false, false];
        setSlotIndexes([0, 1]);
        setBrokenLayers([false, false]);
        setActiveLayer(0);
        setPosterVisible(true);
      }
    };

    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => {
      preference.removeEventListener("change", updatePreference);
      if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
      videos.current.forEach((video) => video?.pause());
    };
  }, [isInView, playWhenVisible, staticOnly]);

  return (
    <div ref={container} className="hero-video-background" aria-hidden="true">
      <img
        className={`hero-video-poster${posterVisible ? " is-visible" : ""}`}
        src={poster}
        srcSet={posterSet}
        sizes="100vw"
        alt=""
        fetchPriority="high"
      />
      {motionEnabled && ([0, 1] as const).map((layer) => {
        const clipIndex = slotIndexes[layer];
        return (
          <video
            key={layer}
            ref={(element) => { videos.current[layer] = element; }}
            className={`hero-video-layer${activeLayer === layer ? " is-active" : ""}${brokenLayers[layer] ? " is-broken" : ""}`}
            src={activeSources[clipIndex]}
            poster={poster}
            muted
            autoPlay={layer === activeLayer}
            playsInline
            preload={layer === activeLayer ? "auto" : "metadata"}
            tabIndex={-1}
            onCanPlay={() => handleCanPlay(layer)}
            onTimeUpdate={() => handleTimeUpdate(layer)}
            onEnded={() => handleTimeUpdate(layer)}
            onError={() => handleVideoError(layer)}
            onTransitionEnd={(event) => {
              if (event.propertyName === "opacity" && pendingLayer.current === layer) finishTransition();
            }}
          />
        );
      })}
      <span className="hero-video-shade" />
    </div>
  );
}
