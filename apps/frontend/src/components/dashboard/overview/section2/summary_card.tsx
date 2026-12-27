
"use client";

import { CircleHelp } from "lucide-react";

const summary = [
  {
    label: "Triage",
    value: "12",
    color: "bg-chart-1",
  },
  {
    label: "Fixing",
    value: "0",
    color: "bg-chart-2",
  },
  {
    label: "Investigating",
    value: "24",
    color: "bg-chart-5",
  },
];

export default function SummaryCard() {
  return (
    <article className="dark flex h-full min-h-0 flex-col rounded-xl border border-border bg-card p-4 sm:p-5">
      {/* Header */}
      <h2 className="text-lg font-semibold leading-none text-card-foreground">
        Summary
      </h2>

      {/* Summary items */}
      <div className="mt-4 flex flex-col gap-2.5">
        {summary.map((item) => (
          <div
            key={item.label}
            className="flex min-h-11 items-center justify-between gap-3 rounded-lg border border-border bg-muted px-3 py-2"
          >
            <span className="flex min-w-0 items-center gap-2.5 text-sm font-medium text-card-foreground">
              <span
                aria-hidden="true"
                className={`size-2 shrink-0 rounded-full ${item.color}`}
              />
              <span className="truncate">{item.label}</span>
            </span>

            <span className="shrink-0 rounded-md bg-background px-2.5 py-1 text-xs font-medium tabular-nums text-muted-foreground">
              {item.value}
            </span>
          </div>
        ))}
      </div>

      {/* Context */}
      <p className="mt-auto flex items-start gap-2 pt-5 text-xs leading-relaxed text-muted-foreground">
        <CircleHelp
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0"
          strokeWidth={1.75}
        />
        <span>
          Incident activity is trending upward this month.
        </span>
      </p>
    </article>
  );
}
