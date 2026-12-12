import Link from "next/link";
import { ArrowUpRight, Clock3, MapPin, MessageCircle, Phone } from "lucide-react";
import { countries, services, site } from "@/lib/content";
import Brand from "@/components/Brand";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-main">
        <div className="footer-brand-col">
          <Brand light />
          <p>Thoughtful guidance for the next step in your education journey. Based in Dillibazar, Kathmandu.</p>
          <Link href="/contact" className="footer-consult">Start a conversation <ArrowUpRight size={16} /></Link>
        </div>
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
        <div className="footer-contact">
          <span className="footer-label">Visit or call</span>
          <a href={`tel:${site.internationalPhone.replaceAll(" ", "")}`}><Phone size={16} />{site.phone}</a>
          <a href={site.whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={16} />WhatsApp {site.whatsappPhone}<ArrowUpRight size={14} /></a>
          <span><MapPin size={16} />{site.address}</span>
          <span><Clock3 size={16} />{site.hours}</span>
          <a href={`mailto:${site.email}`}>{site.email}<ArrowUpRight size={14} /></a>
          <span className="footer-label">Follow Desire</span>
          {site.socials.map((social) => <a key={social.label} href={social.href} target="_blank" rel="noreferrer">{social.label}<ArrowUpRight size={14} /></a>)}
        </div>
      </div>
      <div className="shell footer-bottom">
        <span>© {new Date().getFullYear()} Desire Educational Consultancy Pvt. Ltd.</span>
        <div><Link href="/privacy-policy">Privacy policy</Link><span className="footer-dot" /><Link href="/image-credits">Image credits</Link><span className="footer-dot" /><span>Kathmandu, Nepal</span></div>
      </div>
    </footer>
  );
}
