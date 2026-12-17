"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import { testimonials } from "@/lib/content";

type Testimonial = typeof testimonials[number];

export default function Testimonials({ items = testimonials }: { items?: Testimonial[] }) {
  const [index, setIndex] = useState(0);
  if (!items.length) return <div className="empty-state">There are no published student stories at the moment.</div>;
  const current = items[Math.min(index, items.length - 1)];
  const move = (step: number) => setIndex((index + step + items.length) % items.length);
  return <div className="testimonial-feature">
    <div className="testimonial-mark"><Quote size={30} /></div>
    <blockquote>“{current.quote}”</blockquote>
    <div className="testimonial-meta"><div><strong>{current.name}</strong><span>{current.credential}</span><span>{current.institution} · {current.country}</span></div><div className="carousel-controls"><span>{String(index + 1).padStart(2, "0")} <i /> {String(items.length).padStart(2, "0")}</span><button aria-label="Previous testimonial" onClick={() => move(-1)}><ArrowLeft size={18} /></button><button aria-label="Next testimonial" onClick={() => move(1)}><ArrowRight size={18} /></button></div></div>
    <p className="testimonial-note">Student stories and wording are shown as published on the company website. Individual outcomes vary.</p>
  </div>;
}
