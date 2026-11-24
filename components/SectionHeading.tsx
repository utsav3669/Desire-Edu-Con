import type { ReactNode } from "react";

export default function SectionHeading({ eyebrow, title, copy, action, light = false }: { eyebrow?: string; title: ReactNode; copy?: string; action?: ReactNode; light?: boolean }) {
  return <div className={`section-heading ${light ? "section-heading-light" : ""}`}>
    <div>{eyebrow && <span className="eyebrow"><i />{eyebrow}</span>}<h2>{title}</h2>{copy && <p>{copy}</p>}</div>
    {action && <div className="section-heading-action">{action}</div>}
  </div>;
}
