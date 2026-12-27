
"use client";

import { ArrowUpRight, ShieldCheck } from "lucide-react";

export interface SecurityInsightMetric {
  label: string;
  value: string | number;
}

export interface SecurityInsightData {
  title: string;
  description: string;
  metrics: SecurityInsightMetric[];
}

interface SecurityInsightsProps {
  recommendation?: SecurityInsightData | null;
  loading?: boolean;
  onOpen?: () => void;
}

export default function SecurityInsights({
  recommendation,
  loading = false,
  onOpen,
}: SecurityInsightsProps) {
  return (
    <article className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-primary p-4 text-primary-foreground sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="truncate text-lg font-semibold">
            Security insight
          </h2>
        </div>

        <button
          type="button"
          aria-label="Open security insights"
          onClick={onOpen}
          disabled={!onOpen}
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-foreground transition-colors hover:bg-primary-foreground/20 disabled:cursor-default disabled:opacity-60"
        >
          <ArrowUpRight className="size-5 text-black" />
        </button>
      </div>

      <div className="mt-4 min-w-0">
        {loading ? (
          <div className="space-y-2">
            <div className="h-4 w-3/4 animate-pulse rounded-md bg-primary-foreground/15" />
            <div className="h-3 w-full animate-pulse rounded-md bg-primary-foreground/15" />
            <div className="h-3 w-2/3 animate-pulse rounded-md bg-primary-foreground/15" />
          </div>
        ) : recommendation ? (
          <>
            <h3 className="text-sm font-semibold leading-snug">
              {recommendation.title}
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-primary-foreground/80">
              {recommendation.description}
            </p>
          </>
        ) : (
          <>
            <h3 className="text-sm font-semibold">
              No security insights yet
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-primary-foreground/80">
              AI-generated findings and recommendations will appear here
              when incident data is available.
            </p>
          </>
        )}
      </div>

      <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
        {loading ? (
          Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="min-h-16 animate-pulse rounded-lg border border-primary-foreground/15 bg-primary-foreground/10"
            />
          ))
        ) : recommendation?.metrics?.length ? (
          recommendation.metrics.slice(0, 2).map((metric, index) => (
            <div
              key={`${metric.label}-${index}`}
              className={`flex min-w-0 flex-col justify-between gap-2 rounded-lg border border-border/60 px-3 py-3 text-card-foreground shadow-sm ${
                index === 0 ? "bg-card" : "bg-secondary"
              }`}
            >
              <span className="truncate text-xs font-medium opacity-80">
                {metric.label}
              </span>

              <span className="text-lg font-semibold leading-none tabular-nums">
                {typeof metric.value === "number"
                  ? metric.value.toLocaleString()
                  : metric.value}
              </span>
            </div>
          ))
        ) : (
          <div className="col-span-2 rounded-lg border border-primary-foreground/15 bg-primary-foreground/5 px-3 py-3">
            <p className="text-xs text-primary-foreground/70">
              Recommendation metrics will appear here.
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
