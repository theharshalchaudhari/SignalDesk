"use client";

import Image from "next/image";
import Link from "next/link";
import { Activity, Gauge, Server, Shield, ChevronDown } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { signaldeskSessionUser } from "@/lib/auth/session";

const navigation: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Overview", href: "#overview", icon: Gauge },
  { label: "Services", href: "#services", icon: Server },
  { label: "Incidents", href: "#incidents", icon: Shield },
  { label: "Activity", href: "#activity", icon: Activity },
];

export default function DashboardHeader({
  user,
}: {
  user: signaldeskSessionUser | null;
}) {
  const initials =
    user?.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "—";

  return (
    <header className="sticky top-0 z-30 h-[70px] border-b border-border bg-card">
      <div className="mx-auto flex h-full max-w-[1234px] items-center justify-between gap-4 px-4 sm:px-5">
        <Link href="/" aria-label="SignalDesk home" className="flex shrink-0 items-center">
          <Image
            src="/Logo.svg"
            alt="SignalDesk"
            width={909}
            height={226}
            priority
            className="h-[27px] w-auto object-contain"
          />
        </Link>

        <nav
          aria-label="Dashboard navigation"
          className="hidden items-center gap-0.5 rounded-full border border-border bg-muted/60 p-[3px] md:flex"
        >
          {navigation.map(({ label, href, icon: Icon }, index) => (
            <a
              key={label}
              href={href}
              aria-current={index === 0 ? "page" : undefined}
              className={`inline-flex h-[30px] items-center gap-[7px] rounded-full px-[13px] text-[10px] transition-colors ${
                index === 0
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <Icon size={12} strokeWidth={1.8} />
              {label}
            </a>
          ))}
        </nav>

        <div className="flex min-w-0 items-center gap-2.5">
          <span className="hidden text-[10px] text-muted-foreground sm:inline">Workspace</span>
          <span className="flex size-[31px] shrink-0 items-center justify-center rounded-full border border-border bg-muted text-[10px] font-semibold text-foreground">
            {initials}
          </span>
          <div className="hidden min-w-0 sm:block">
            <p className="max-w-[132px] truncate text-[10px] font-medium leading-[15px] text-card-foreground">
              {user?.fullName || "Checking session"}
            </p>
            <p className="max-w-[132px] truncate text-[9px] leading-[13px] text-muted-foreground">
              {user?.email || " "}
            </p>
          </div>
          <ChevronDown size={13} className="hidden shrink-0 text-muted-foreground sm:block" />
        </div>
      </div>
    </header>
  );
}
