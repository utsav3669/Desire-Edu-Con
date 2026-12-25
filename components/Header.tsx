"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronDown, Mail, MapPin, Menu, MessageCircle, X } from "lucide-react";
import { countries, site } from "@/lib/content";
import { financeSections } from "@/lib/guide-content";
import type { MainNavigationItem } from "@/lib/cms/navigation";
import Brand from "@/components/Brand";

export default function Header({ siteInfo = site, mainNavigation }: { siteInfo?: typeof site; mainNavigation?: MainNavigationItem[] | null }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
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
  const close = () => { setOpen(false); setOpenDropdown(null); };
  const isActive = (href: string) => href === "/" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  const managedLink = (item: MainNavigationItem, child = false) => {
    const active = !/^https?:\/\//i.test(item.href) && isActive(item.href);
    const className = `${active ? "is-active " : ""}${item.cta ? "nav-cta" : ""}`.trim() || undefined;
    const content = <>{item.prefix && <span>{item.prefix}</span>} {item.label}{item.all && <> <ArrowUpRight size={15} /></>}{item.cta && <> <ArrowUpRight size={15} /></>}</>;
    const ariaCurrent = active ? "page" : undefined;
    const target = item.targetBlank ? "_blank" : undefined;
    const rel = target ? "noopener noreferrer" : undefined;
    if (/^https?:\/\//i.test(item.href) || target) return <a href={item.href} className={`${className ?? ""}${child && item.all ? " dropdown-all" : ""}`.trim() || undefined} aria-current={ariaCurrent} target={target} rel={rel} onClick={close}>{content}</a>;
    return <Link href={item.href} className={`${className ?? ""}${child && item.all ? " dropdown-all" : ""}`.trim() || undefined} aria-current={ariaCurrent} onClick={close}>{content}</Link>;
  };

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="contact-bar">
        <div className="contact-bar-inner shell">
          <div className="contact-bar-links">
            <a className="contact-whatsapp" href={siteInfo.whatsappUrl} aria-label={`Chat on WhatsApp at ${siteInfo.whatsappPhone}`}>
              <MessageCircle size={14} aria-hidden="true" />
              <span>WhatsApp {siteInfo.whatsappPhone}</span>
            </a>
            <a className="contact-location" href="https://maps.app.goo.gl/cZUoShkdEvpEDvaw6" target="_blank" rel="noreferrer" aria-label={`Find us at ${siteInfo.address}`}>
              <MapPin size={14} aria-hidden="true" />
              <span>{siteInfo.address}</span>
            </a>
            <a className="contact-email" href={`mailto:${siteInfo.email}`}>
              <Mail size={14} aria-hidden="true" />
              <span>{siteInfo.email}</span>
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
          {mainNavigation ? mainNavigation.filter((item) => item.visible !== false).map((item) => {
            const children = item.children?.filter((child) => child.visible !== false) ?? [];
            const key = `${item.href}:${item.label}`;
            if (children.length) return <div className={`nav-dropdown ${openDropdown === key ? "mobile-dropdown-open" : ""}`} key={key}>
              {managedLink(item)}
              <button type="button" className="mobile-dropdown-toggle" aria-label={`${openDropdown === key ? "Close" : "Open"} ${item.label} links`} aria-expanded={openDropdown === key} onClick={() => setOpenDropdown(openDropdown === key ? null : key)}><ChevronDown size={16} /></button>
              <div className={`dropdown-panel ${item.panelClass ?? "small-dropdown"}`}>
                {children.map((child, index) => child.sectionLabel
                  ? <span className="dropdown-label" key={`section-${index}`}>{child.label}</span>
                  : <span className="managed-dropdown-link" key={`${child.href}-${child.label}`}>{managedLink({ ...child, cta: false }, true)}</span>)}
              </div>
            </div>;
            return <span className="managed-main-link" key={key}>{managedLink(item)}</span>;
          }) : <>
          <Link href="/" aria-current={isActive("/") ? "page" : undefined} onClick={close}>Home</Link>
          <div className="nav-dropdown">
            <Link href="/study-abroad" className={isActive("/study-abroad") ? "is-active" : undefined} aria-current={pathname === "/study-abroad" ? "page" : undefined} onClick={close}>Destinations</Link>
            <div className="dropdown-panel destination-menu">
              <Link href="/study-abroad" onClick={close} className="dropdown-all">Explore all destinations <ArrowUpRight size={15} /></Link>
              <span className="dropdown-label">Primary destinations</span>
              {countries.filter((c) => ["new-zealand", "usa"].includes(c.slug)).map((c) => <Link key={c.slug} href={`/study-abroad/${c.slug}`} aria-current={pathname === `/study-abroad/${c.slug}` ? "page" : undefined} onClick={close}><span>{c.flag}</span> {c.name}</Link>)}
              <span className="dropdown-label">Other destinations</span>
              {countries.filter((c) => !["new-zealand", "usa"].includes(c.slug)).map((c) => <Link key={c.slug} href={`/study-abroad/${c.slug}`} onClick={close}><span>{c.flag}</span> {c.name}</Link>)}
            </div>
          </div>
          <div className="nav-dropdown">
            <Link href="/plan-your-finances" className={isActive("/plan-your-finances") ? "is-active" : undefined} onClick={close}>Finances</Link>
            <div className="dropdown-panel">
              <Link href="/plan-your-finances" onClick={close} className="dropdown-all">Financial planning hub <ArrowUpRight size={15} /></Link>
              {financeSections.map((item) => <Link key={item.slug} href={`/plan-your-finances/${item.slug}`} onClick={close}>{item.title}</Link>)}
            </div>
          </div>
          <div className="nav-dropdown">
            <Link href="/courses" className={isActive("/courses") || isActive("/universities") ? "is-active" : undefined} onClick={close}>Courses</Link>
            <div className="dropdown-panel small-dropdown"><Link href="/courses" onClick={close}>Course finder</Link><Link href="/universities" onClick={close}>University directory</Link></div>
          </div>
          <div className="nav-dropdown">
            <Link href="/student-support" className={isActive("/student-support") || isActive("/prepare") || isActive("/arrival") || isActive("/services") ? "is-active" : undefined} onClick={close}>Student Support</Link>
            <div className="dropdown-panel small-dropdown"><Link href="/student-support" onClick={close}>After-arrival support</Link><Link href="/prepare" onClick={close}>Prepare for departure</Link><Link href="/arrival" onClick={close}>Arrival guides</Link><Link href="/services" onClick={close}>Our services</Link></div>
          </div>
          <Link href="/parents" className={isActive("/parents") ? "is-active" : undefined} aria-current={isActive("/parents") ? "page" : undefined} onClick={close}>Parents</Link>
          <div className="nav-dropdown">
            <Link href="/about" className={isActive("/about") ? "is-active" : undefined} aria-current={pathname === "/about" ? "page" : undefined} onClick={close}>About</Link>
            <div className="dropdown-panel small-dropdown">
              <Link href="/about#who-we-are" onClick={close}>Who We Are</Link>
              <Link href="/about#our-team" onClick={close}>Our Team</Link>
              <Link href="/about/team-office" onClick={close}>Team and office</Link>
            </div>
          </div>
          <div className="nav-dropdown">
            <Link href="/blog" className={isActive("/blog") || isActive("/faqs") ? "is-active" : undefined} onClick={close}>Resources</Link>
            <div className="dropdown-panel small-dropdown"><Link href="/scholarships" onClick={close}>Scholarships</Link><Link href="/faqs" onClick={close}>FAQs</Link><Link href="/blog" onClick={close}>Journal</Link><Link href="/success-stories" onClick={close}>Student stories</Link><Link href="/interview-preparation" onClick={close}>Interview preparation</Link><Link href="/image-credits" onClick={close}>Image credits</Link></div>
          </div>
          <div className="nav-dropdown">
            <Link href="/contact" className={`nav-cta${isActive("/contact") ? " is-active" : ""}`} aria-current={isActive("/contact") ? "page" : undefined} onClick={close}>Contact <ArrowUpRight size={15} /></Link>
            <div className="dropdown-panel small-dropdown"><Link href="/appointments" onClick={close}>Book a counselling appointment</Link><Link href="/about/team-office" onClick={close}>Office locations</Link></div>
          </div>
          </>}
        </nav>
      </div>
    </header>
  );
}
