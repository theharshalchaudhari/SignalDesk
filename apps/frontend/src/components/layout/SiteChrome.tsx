"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Header from "@/components/common/header";
import Footer from "@/components/layout/Footer";
import { AsciiReveal } from "ascii-reveal";

export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isDashboard =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  if (isDashboard) return children;

  return (
    <>
      <Header />
      <AsciiReveal key={pathname} loading={false} preset="terminal" origin="pointer">
        {children}
      </AsciiReveal>
      <Footer />
    </>
  );
}
