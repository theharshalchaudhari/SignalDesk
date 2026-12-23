"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ComponentType, type ReactNode } from "react";

type SmoothScrollProps = { children: ReactNode };
const smoothScrollRoutes = new Set(["/for-schools", "/contact"]);

export default function SmoothScrolling({
  children,
}: SmoothScrollProps) {
  const pathname = usePathname();
  const [SmoothScroll, setSmoothScroll] =
    useState<ComponentType<SmoothScrollProps> | null>(null);

  useEffect(() => {
    if (!smoothScrollRoutes.has(pathname)) {
      setSmoothScroll(null);
      return;
    }

    let cancelled = false;
    void import("./SmoothScrollRuntime")
      .then(({ default: Runtime }) => {
        if (!cancelled) setSmoothScroll(() => Runtime);
      })
      .catch((error: unknown) => {
        console.error("Unable to load smooth scrolling.", error);
      });

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  if (!SmoothScroll || !smoothScrollRoutes.has(pathname)) {
    return <>{children}</>;
  }
  return <SmoothScroll>{children}</SmoothScroll>;
}
