import { ChevronDown } from "lucide-react";

export type FAQ = [string, string];
export default function FAQList({ items, title = "Common questions", eyebrow = "Answers, clearly", description = "Start with a direct answer. Every student’s requirements still depend on their course and circumstances." }: { items: FAQ[]; title?: string; eyebrow?: string; description?: string }) {
  const schema = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) };
  return <section className="faq-section shell" aria-labelledby="faq-title">
    <div className="faq-intro"><span className="eyebrow"><i />{eyebrow}</span><h2 id="faq-title">{title}</h2><p>{description}</p></div>
    <div className="faq-list">{items.map(([question, answer]) => <details key={question} className="faq-item"><summary>{question}<ChevronDown size={18} /></summary><p>{answer}</p></details>)}</div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
  </section>;
}
