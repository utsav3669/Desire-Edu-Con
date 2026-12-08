import Link from "next/link";
import { ArrowUpRight, Clock3, Mail, MapPin, MessageCircle, Phone, Share2 } from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import EnquiryForm from "@/components/EnquiryForm";
import { StudentProfileForm } from "@/components/InteractiveTools";
import CTASection from "@/components/CTASection";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/content";

export const metadata = pageMetadata("Contact Desire Educational Consultancy", "Contact Desire Educational Consultancy in Dillibazar, Kathmandu. Call 01-4528538, email the admissions team or send a study enquiry.", "/contact");

export default function ContactPage() {
  return <>
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Contact" }]} /><span className="eyebrow"><i />Let’s start a conversation</span><h1>Tell us where you hope to go.</h1><p>Visit us in Dillibazar or send an enquiry about study options, applications or your next question.</p></div><div className="page-hero-aside"><p>Desire Educational Consultancy Pvt. Ltd.<br />Dillibazar, Kathmandu, Nepal</p></div></div></section>
    <section className="section shell"><div className="contact-layout"><div className="contact-panel"><span className="eyebrow"><i />Visit or get in touch</span><h2>We’re here to help you find the next step.</h2><p>Share what you are considering and the team can help you identify which details to explore first.</p><div className="contact-lines"><div className="contact-line"><Phone size={18} /><div><strong>Phone</strong><a href={`tel:${site.internationalPhone.replaceAll(" ", "")}`}>{site.phone} <ArrowUpRight size={13} /></a></div></div><div className="contact-line"><Mail size={18} /><div><strong>Email</strong><a href={`mailto:${site.email}`}>{site.email} <ArrowUpRight size={13} /></a></div></div><div className="contact-line"><MessageCircle size={18} /><div><strong>WhatsApp</strong><a href={site.whatsappUrl} target="_blank" rel="noreferrer">{site.whatsappPhone} <ArrowUpRight size={13} /></a></div></div><div className="contact-line"><MapPin size={18} /><div><strong>Address</strong><span>{site.address}</span></div></div><div className="contact-line"><Clock3 size={18} /><div><strong>Opening hours</strong><span>{site.hours}</span></div></div><div className="contact-line"><Share2 size={18} /><div><strong>Follow Desire</strong><div className="contact-social-links">{site.socials.map((social) => <a key={social.label} href={social.href} target="_blank" rel="noreferrer">{social.label}<ArrowUpRight size={12} /></a>)}</div></div></div></div><p className="review-note">Hours are shown as published on the company website; confirm holiday and weekend schedules before visiting.</p><Link className="text-link" href="/appointments">Request a student or family counselling time <ArrowUpRight size={14} /></Link></div><div><EnquiryForm /><StudentProfileForm /><iframe className="map-embed" title="Map showing Dillibazar, Kathmandu" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=Dillibazar%2C%20Kathmandu%2C%20Nepal&z=15&output=embed" /><p className="map-note">Map provided by Google Maps. <a href="https://maps.google.com/?q=Dillibazar,+Kathmandu,+Nepal" target="_blank" rel="noreferrer">Open in Google Maps <ArrowUpRight size={12} /></a></p></div></div></section>
    <CTASection title="Prefer to speak with someone?" copy="Call the Kathmandu office during its listed opening hours." button="Call 01-4528538" />
  </>;
}
