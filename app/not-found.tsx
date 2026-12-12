import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function NotFound() {
  return <section className="not-found"><div><span className="eyebrow"><i />404 · Page not found</span><h1>This page has moved on.</h1><p>Try the homepage or browse the study destinations.</p><div className="hero-actions" style={{ justifyContent: "center" }}><Link href="/" className="button button-primary">Go home <ArrowUpRight size={16} /></Link><Link href="/study-abroad" className="button button-outline">Study destinations</Link></div></div></section>;
}
