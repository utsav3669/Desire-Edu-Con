import Breadcrumb from "@/components/Breadcrumb";
import BlogDirectory from "@/components/BlogDirectory";
import CTASection from "@/components/CTASection";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Study Abroad Journal", "Helpful articles on study destinations, student visas, IELTS and PTE, scholarships, university research and overseas admissions for students in Nepal.", "/blog");

export default function BlogPage() {
  return <>
    <section className="page-hero"><div className="shell page-hero-grid"><div className="page-hero-copy"><Breadcrumb items={[{ label: "Journal" }]} /><span className="eyebrow"><i />A useful read</span><h1>Ideas for a well-informed next step.</h1><p>Original, practical guidance for students and families researching international education.</p></div><div className="page-hero-aside"><p>For application and immigration details, use each institution’s and government authority’s current official guidance.</p></div></div></section>
    <section className="section shell"><BlogDirectory /></section>
    <CTASection title="Have a question after reading?" copy="Bring it to a counsellor and decide what to check next." />
  </>;
}
