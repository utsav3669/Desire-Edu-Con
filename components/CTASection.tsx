import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function CTASection({ title = "Let’s make your international education plans a reality.", copy = "Start with a conversation about your goals, questions and next steps.", button = "Book your free consultation", href = "/contact" }: { title?: string; copy?: string; button?: string; href?: string }) {
  return <section className="closing-cta"><div className="shell closing-grid"><div className="closing-copy"><span className="eyebrow"><i />Your next chapter</span><h2>{title}</h2><p>{copy}</p></div><Link href={href} className="button button-white">{button}<ArrowUpRight size={17} /></Link></div></section>;
}
