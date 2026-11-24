"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Mail, MapPin, Menu, MessageCircle, X } from "lucide-react";
import { countries, services, site } from "@/lib/content";
import Brand from "@/components/Brand";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.classList.toggle("nav-open", open);
    return () => document.body.classList.remove("nav-open");
  }, [open]);
  const close = () => setOpen(false);

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="contact-bar">
        <div className="contact-bar-inner shell">
          <div className="contact-bar-links">
            <a className="contact-whatsapp" href={`https://wa.me/${site.internationalPhone.replace(/\D/g, "")}`} aria-label={`Chat on WhatsApp at ${site.internationalPhone}`}>
              <MessageCircle size={14} aria-hidden="true" />
              <span>WhatsApp {site.internationalPhone}</span>
            </a>
            <a className="contact-location" href="https://maps.app.goo.gl/cZUoShkdEvpEDvaw6" target="_blank" rel="noreferrer" aria-label={`Find us at ${site.address}`}>
              <MapPin size={14} aria-hidden="true" />
              <span>{site.address}</span>
            </a>
            <a className="contact-email" href={`mailto:${site.email}`}>
              <Mail size={14} aria-hidden="true" />
              <span>{site.email}</span>
            </a>
          </div>
        </div>
      </div>
      <div className="header-inner shell">
        <Brand />
        <button className="menu-toggle" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav className={`main-nav ${open ? "nav-visible" : ""}`} aria-label="Main navigation">
          <Link href="/" onClick={close}>Home</Link>
          <Link href="/about" onClick={close}>About</Link>
          <div className="nav-dropdown">
            <Link href="/services" onClick={close}>Services</Link>
            <div className="dropdown-panel">
              <Link href="/services" onClick={close} className="dropdown-all">All services <ArrowUpRight size={15} /></Link>
              {services.map((s) => <Link key={s.slug} href={`/services/${s.slug}`} onClick={close}>{s.name}</Link>)}
            </div>
          </div>
          <div className="nav-dropdown">
            <Link href="/study-abroad" onClick={close}>Study abroad</Link>
            <div className="dropdown-panel destination-menu">
              <Link href="/study-abroad" onClick={close} className="dropdown-all">Explore destinations <ArrowUpRight size={15} /></Link>
              {countries.map((c) => <Link key={c.slug} href={`/study-abroad/${c.slug}`} onClick={close}><span>{c.flag}</span> {c.name}</Link>)}
            </div>
          </div>
          <Link href="/universities" onClick={close}>Universities</Link>
          <div className="nav-dropdown">
            <Link href="/blog" onClick={close}>Resources</Link>
            <div className="dropdown-panel small-dropdown">
              <Link href="/blog" onClick={close}>Journal</Link>
              <Link href="/interview-preparation" onClick={close}>Interview preparation</Link>
            </div>
          </div>
          <Link href="/contact" onClick={close}>Contact</Link>
          <Link href="/contact" className="nav-cta" onClick={close}>Free consultation <ArrowUpRight size={15} /></Link>
        </nav>
      </div>
    </header>
  );
}
