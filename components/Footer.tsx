import Link from "next/link";
import { ArrowUpRight, Clock3, MapPin, MessageCircle, Phone } from "lucide-react";
import { countries, services, site } from "@/lib/content";
import type { FooterNavigationGroup } from "@/lib/cms/navigation";
import Brand from "@/components/Brand";

export default function Footer({ siteInfo = site, footerNavigation }: { siteInfo?: typeof site; footerNavigation?: FooterNavigationGroup[] | null }) {
  return (
    <footer className="site-footer">
      <div className="footer-flag-banner" aria-hidden="true" />
      <div className="shell footer-main">
        <div className="footer-brand-col">
          <Brand light />
          <p>{siteInfo.description}</p>
          <Link href="/contact" className="footer-consult">Start a conversation <ArrowUpRight size={16} /></Link>
        </div>
        {footerNavigation ? footerNavigation.map((group) => <div className="footer-col" key={group.label}>
          <span className="footer-label">{group.label}</span>
          {group.items.map((item) => item.sectionLabel ? <span className="footer-label" key={`section-${item.label}`}>{item.label}</span> : <Link key={`${item.href}-${item.label}`} href={item.href}>{item.label}</Link>)}
        </div>) : <>
          <div className="footer-col">
            <span className="footer-label">Explore</span>
            <Link href="/about">About us</Link><Link href="/about/team-office">Team and office</Link><Link href="/services">Our services</Link><Link href="/courses">Course finder</Link><Link href="/universities">Universities</Link><Link href="/scholarships">Scholarships</Link><Link href="/parents">Parent information</Link><Link href="/student-support">Student support</Link><Link href="/appointments">Counselling appointment</Link><Link href="/faqs">FAQs</Link><Link href="/interview-preparation">Interview preparation</Link><Link href="/blog">Journal</Link><Link href="/image-credits">Image credits</Link><Link href="/contact">Contact</Link>
          </div>
          <div className="footer-col">
            <span className="footer-label">Services</span>
            {services.map((service) => <Link key={service.slug} href={`/services/${service.slug}`}>{service.name}</Link>)}
          </div>
          <div className="footer-col">
            <span className="footer-label">Destinations</span>
            {countries.map((country) => <Link key={country.slug} href={`/study-abroad/${country.slug}`}>{country.name}</Link>)}
          </div>
        </>}
        <div className="footer-contact">
          <span className="footer-label">Visit or call</span>
          <a href={`tel:${siteInfo.internationalPhone.replaceAll(" ", "")}`}><Phone size={16} />{siteInfo.phone}</a>
          <a href={siteInfo.whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={16} />WhatsApp {siteInfo.whatsappPhone}<ArrowUpRight size={14} /></a>
          <span><MapPin size={16} />{siteInfo.address}</span>
          <span><Clock3 size={16} />{siteInfo.hours}</span>
          <a href={`mailto:${siteInfo.email}`}>{siteInfo.email}<ArrowUpRight size={14} /></a>
          <span className="footer-label">Follow Desire</span>
          {siteInfo.socials.map((social) => <a key={social.label} href={social.href} target="_blank" rel="noreferrer">{social.label}<ArrowUpRight size={14} /></a>)}
        </div>
      </div>
      <div className="shell footer-bottom">
        <span>© {new Date().getFullYear()} Desire Educational Consultancy Pvt. Ltd.</span>
        <div><Link href="/privacy-policy">Privacy policy</Link><span className="footer-dot" /><Link href="/image-credits">Image credits</Link><span className="footer-dot" /><span>Kathmandu, Nepal</span></div>
      </div>
    </footer>
  );
}
