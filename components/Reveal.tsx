"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

export default function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const revealClassName = ["reveal-motion", className].filter(Boolean).join(" ");
  return <motion.div className={revealClassName} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.16 }} transition={{ duration: 0.52, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}
