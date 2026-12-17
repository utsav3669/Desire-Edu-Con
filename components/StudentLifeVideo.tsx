"use client";

import { useEffect, useRef, useState } from "react";

/** A single, lazy-starting video keeps the editorial section from decoding two clips at once. */
export default function StudentLifeVideo({ videoSrc = "/assets/hero-video/students-campus-life.mp4", posterSrc = "/images/hero/india-university-campus-poster-960.webp", label = "Student life · in motion" }: { videoSrc?: string; posterSrc?: string; label?: string }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [motionAllowed, setMotionAllowed] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotionAllowed(!preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "120px" });
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (visible && motionAllowed) video.play().catch(() => undefined);
    else video.pause();
  }, [visible, motionAllowed]);

  return (
    <div ref={frameRef} className="home-video-frame">
      {visible && motionAllowed && (
        <video
          ref={videoRef}
          className="student-life-video"
          src={videoSrc}
          poster={posterSrc}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
        />
      )}
      <img className="student-life-poster" src={posterSrc} alt="" loading="lazy" />
      <span className="home-video-label"><i /> {label}</span>
    </div>
  );
}
