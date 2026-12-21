"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import CounsellingModal from "@/components/CounsellingModal";

export default function SiteChrome({ header, footer, children }: { header: ReactNode; footer: ReactNode; children: ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/desireadmin")) return <>{children}</>;
  return <>{header}<main>{children}</main>{footer}<CounsellingModal /></>;
}

