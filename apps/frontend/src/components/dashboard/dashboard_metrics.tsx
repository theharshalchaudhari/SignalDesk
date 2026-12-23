"use client";

import { useState } from "react";
import { ArrowUpRight, CircleHelp } from "lucide-react";

const summary = [
  { label: "Triage", value: "12", color: "bg-chart-1" },
  { label: "Fixing", value: "0", color: "bg-chart-2" },
  { label: "Investigating", value: "24", color: "bg-chart-5" },
];

const ranges = ["12 months", "30 days", "1 week"] as const;

export default function DashboardMetrics() {
  const [range, setRange] = useState<(typeof ranges)[number]>("30 days");

  return (
    <section className="dark mt-6 grid gap-4 lg:min-h-[clamp(20rem,42svh,30rem)] lg:grid-cols-[minmax(12rem,0.22fr)_minmax(0,1fr)_minmax(11rem,0.2fr)]">
      <article className="flex flex-col rounded-[22px] border border-border bg-card p-5 sm:p-6">
        <h2 className="text-sm font-medium text-card-foreground">Summary</h2>
        <div className="mt-4 space-y-3">
          {summary.map((item) => (
            <div
              key={item.label}
              className="flex min-h-12 items-center justify-between rounded-xl border border-border bg-muted px-3"
            >
              <span className="flex items-center gap-2 text-xs text-card-foreground">
                <span className={`size-2 rounded-full ${item.color}`} />
                {item.label}
              </span>
              <span className="rounded-full bg-background px-2.5 py-1 text-[10px] text-muted-foreground">
                {item.value}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-auto flex items-start gap-2 pt-5 text-[10px] leading-4 text-muted-foreground">
          <CircleHelp className="mt-0.5 size-3.5 shrink-0" />
          Incident activity is trending upward this month.
        </p>
      </article>

      <article className="flex min-w-0 flex-col rounded-[22px] border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-medium text-card-foreground">
            Incident frequency
          </h2>
          <div
            className="flex rounded-full border border-border bg-background p-1"
            role="group"
            aria-label="Incident frequency range"
          >
            {ranges.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={range === item}
                onClick={() => setRange(item)}
                className={`rounded-full px-3 py-1.5 text-[10px] transition-colors ${
                  range === item
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-1 items-center">
          <svg
            viewBox="0 0 620 190"
            className="h-[240px] w-full sm:h-[280px] lg:h-[clamp(230px,31svh,360px)]"
            role="img"
            aria-label={`Illustrative incident frequency chart for ${range}`}
            preserveAspectRatio="none"
          >
            {[25, 65, 105, 145].map((y) => (
              <line
                key={y}
                x1="30"
                y1={y}
                x2="610"
                y2={y}
                stroke="var(--border)"
                strokeWidth="1"
                opacity="0.62"
              />
            ))}
            {[95, 205, 315, 425, 535].map((x) => (
              <line
                key={x}
                x1={x}
                y1="18"
                x2={x}
                y2="145"
                stroke="var(--border)"
                strokeWidth="1"
                opacity="0.5"
              />
            ))}
            <path
              d="M30 50 C78 44 88 146 132 130 S182 73 218 96 S267 145 300 93 S355 40 395 90 S448 126 486 76 S550 40 610 68"
              fill="none"
              stroke="var(--chart-1)"
              strokeWidth="2"
            />
            <path
              d="M30 132 C75 136 89 90 132 105 S181 128 218 61 S269 147 310 120 S354 105 395 55 S444 101 486 91 S548 67 610 123"
              fill="none"
              stroke="var(--chart-5)"
              strokeWidth="2"
            />
            <path
              d="M30 120 C76 117 91 136 132 111 S179 85 218 119 S270 94 310 100 S354 141 395 100 S451 74 486 107 S546 125 610 99"
              fill="none"
              stroke="var(--chart-4)"
              strokeWidth="1.8"
            />
            <circle cx="310" cy="93" r="5" fill="var(--chart-1)" />
            <circle
              cx="310"
              cy="93"
              r="10"
              fill="var(--chart-1)"
              opacity="0.18"
            />
            <g transform="translate(315 18)">
              <rect
                width="91"
                height="43"
                rx="8"
                fill="var(--popover)"
                stroke="var(--border)"
              />
              <text
                x="10"
                y="17"
                fill="var(--popover-foreground)"
                fontSize="10"
              >
                7 September
              </text>
              <text
                x="10"
                y="32"
                fill="var(--muted-foreground)"
                fontSize="10"
              >
                318 incidents
              </text>
            </g>
            <text x="30" y="172" fill="var(--muted-foreground)" fontSize="10">
              24 Aug
            </text>
            <text x="126" y="172" fill="var(--muted-foreground)" fontSize="10">
              31 Aug
            </text>
            <text x="224" y="172" fill="var(--muted-foreground)" fontSize="10">
              7 Sept
            </text>
            <text x="328" y="172" fill="var(--muted-foreground)" fontSize="10">
              14 Sept
            </text>
            <text x="431" y="172" fill="var(--muted-foreground)" fontSize="10">
              21 Sept
            </text>
            <text x="537" y="172" fill="var(--muted-foreground)" fontSize="10">
              28 Sept
            </text>
          </svg>
        </div>
      </article>

      <article className="relative flex min-h-[250px] flex-col overflow-hidden rounded-[22px] bg-primary p-5 text-primary-foreground sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium">Security insight</h2>
          <button
            type="button"
            aria-label="Open security insights"
            className="flex size-9 items-center justify-center rounded-full bg-primary-foreground/15 transition-colors hover:bg-primary-foreground/25"
          >
            <ArrowUpRight size={17} />
          </button>
        </div>
        <p className="mt-4 max-w-[190px] text-xs leading-[18px] text-primary-foreground/85">
          Encryption keeps service data protected and your team ready to respond.
        </p>
        <div className="relative mt-auto h-[92px]">
          <div className="absolute left-1 right-1 top-4 flex h-10 -rotate-[4deg] items-center justify-between rounded-xl bg-card px-3 text-xs text-card-foreground shadow-lg">
            <span>Priority</span>
            <span className="flex size-6 items-center justify-center rounded-full bg-foreground text-[10px] text-background">
              3
            </span>
          </div>
          <div className="absolute left-2 right-0 top-[51px] flex h-10 rotate-[3deg] items-center justify-between rounded-xl bg-secondary px-3 text-xs text-secondary-foreground shadow-lg">
            <span>Thread</span>
            <span className="flex size-6 items-center justify-center rounded-full bg-foreground text-[10px] text-background">
              1
            </span>
          </div>
        </div>
      </article>
    </section>
  );
}
