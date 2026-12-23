
"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

type FooterLink = {
  label: string;
  href: string;
};

type FooterColumn = {
  title: string;
  links: FooterLink[];
};

const COLUMNS: FooterColumn[][] = [
  [
    {
      title: "Platform",
      links: [
        { label: "Application Monitoring", href: "/#monitoring" },
        { label: "Incident Management", href: "/#incidents" },
        { label: "User-Reported Issues", href: "/#user-reports" },
        { label: "Service Health", href: "/#features" },
      ],
    },
  ],
  [
    {
      title: "Workflows",
      links: [
        { label: "Monitor Services", href: "/#monitoring" },
        { label: "Detect Failures", href: "/#features" },
        { label: "Investigate Incidents", href: "/#incidents" },
        { label: "Track Resolution", href: "/#incidents" },
      ],
    },
  ],
  [
    {
      title: "Developers",
      links: [
        { label: "Service Integration", href: "/#integration" },
        { label: "Health Check Setup", href: "/#monitoring" },
        { label: "Issue Reporting", href: "/#user-reports" },
        { label: "Contact Support", href: "/contact" },
      ],
    },
  ],
  [
    {
      title: "Company",
      links: [
        { label: "About SignalDesk", href: "/#about" },
        { label: "Contact", href: "/contact" },
      ],
    },
  ],
  [
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms of Use", href: "/terms" },
      ],
    },
  ],
];

export function Footer() {
  return (
    <footer className="relative w-full overflow-hidden border-t border-border/40 bg-background/80 text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[280px] bg-gradient-to-t from-primary/35 via-primary/50 to-transparent sm:h-[360px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-16 h-[220px] bg-gradient-to-t from-secondary/30 via-secondary/20 to-transparent blur-2xl"
      />

      <div className="relative z-10 mx-auto max-w-[92%] px-4 pt-15 pb-0 sm:px-6 lg:pt-40">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(240px,1.15fr)_repeat(5,minmax(0,1fr))] lg:gap-8">
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Detect Early.
                <br />
                Respond Faster.
              </h2>

              <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
                Monitor application health, detect service failures, and
                manage incidents through one unified platform.
              </p>
            </div>

            <div className="space-y-2.5 pt-2 text-xs text-muted-foreground">
              <Link
                href="/contact"
                className="flex items-center gap-2 transition-colors hover:text-foreground"
              >
                Contact SignalDesk
                <ArrowUpRight className="h-3.5 w-3.5 text-primary" />
              </Link>

              <Link
                href="/"
                className="flex items-center gap-2 transition-colors hover:text-foreground"
              >
                Explore the platform
                <ArrowUpRight className="h-3.5 w-3.5 text-primary" />
              </Link>
            </div>
          </div>

          {COLUMNS.map((columnGroups, colIndex) => (
            <div
              key={colIndex}
              className="flex flex-col gap-8"
            >
              {columnGroups.map((group) => (
                <div key={group.title}>
                  <h3 className="text-sm font-semibold tracking-wide text-foreground">
                    {group.title}
                  </h3>

                  <ul className="mt-4 space-y-2.5">
                    {group.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="group inline-flex items-center gap-2 text-[13px] leading-snug text-muted-foreground transition-colors hover:text-foreground"
                        >
                          <span>{link.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-border/40 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} SignalDesk · All rights reserved.
          </p>

          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 font-medium text-primary transition-opacity hover:opacity-85 dark:text-secondary"
          >
            <span>Get in touch</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="relative z-10 mx-auto -mb-3 flex w-full max-w-[94%] items-end justify-center px-2 pt-4 sm:-mb-6 sm:pt-6">
        <Image
          src="/Logo.svg"
          alt="SignalDesk"
          width={909}
          height={226}
          sizes="94vw"
          draggable={false}
          className="h-auto w-full select-none object-contain opacity-90 [mask-image:linear-gradient(to_bottom,hsl(var(--foreground))_0%,transparent_100%)]"
        />
      </div>
    </footer>
  );
}

export default Footer;
