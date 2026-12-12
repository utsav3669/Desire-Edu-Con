import type { ReactNode } from "react";

export default function Reveal({ children, className = "", delay: _delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const revealClassName = ["reveal-motion", className].filter(Boolean).join(" ");
  return <div className={revealClassName}>{children}</div>;
}
