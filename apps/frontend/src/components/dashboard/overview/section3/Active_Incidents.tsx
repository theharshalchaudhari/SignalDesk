"use client";

import { useMemo, useState } from "react";
import { ArrowDownWideNarrow, ArrowUpRight, Clock3 } from "lucide-react";
import type { OverviewIncident } from "../overview_types";

type SortMode = "Newest" | "Oldest";

function timeAgo(value: string) {
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return "Unknown";
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60_000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function ActiveIncidents({ incidents = [], onViewAll }: { incidents: OverviewIncident[]; onViewAll?: () => void }) {
  const [sort, setSort] = useState<SortMode>("Newest");
  const active = useMemo(() => {
    const records = incidents.filter((incident) => !incident.resolved).sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
    if (sort === "Oldest") records.reverse();
    return records.slice(0, 3);
  }, [incidents, sort]);

  return (
    <article className="dark flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-card px-4 py-3">
      <header className="flex shrink-0 items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-card-foreground">Active incidents</h2>
          <span className={`size-2 rounded-full ${active.length ? "bg-destructive" : "bg-chart-2"}`} />
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => setSort((current) => current === "Newest" ? "Oldest" : "Newest")} className="inline-flex h-7 items-center gap-1 rounded-full border border-border px-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            {sort}<ArrowDownWideNarrow className="size-3" />
          </button>
          <button type="button" onClick={onViewAll} disabled={!onViewAll} className="inline-flex h-7 items-center gap-1 rounded-full border border-border px-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50">
            All<ArrowUpRight className="size-3" />
          </button>
        </div>
      </header>
      <div className="mt-2.5 grid min-h-0 flex-1 grid-cols-1 grid-rows-3 gap-1.5" aria-live="polite">
        {active.map((incident) => (
          <div key={incident._id} className="flex h-full min-h-0 min-w-0 flex-col justify-center overflow-hidden rounded-lg border border-border bg-muted/50 px-2.5 py-1.5 sm:px-3">
            <div className="flex min-w-0 items-center justify-between gap-2">
              <span className="shrink-0 rounded-full border border-destructive/20 bg-destructive/10 px-2 py-0.5 text-[9px] font-medium text-destructive">Down</span>
              <div className="flex shrink-0 items-center gap-2 text-[9px] text-muted-foreground">
                <span>{incident.endpoint.method}</span>
                <span className="inline-flex items-center gap-1"><Clock3 className="size-3" />{timeAgo(incident.startedAt)}</span>
              </div>
            </div>
            <div className="mt-1 min-w-0">
              <h3 className="truncate text-[11px] font-semibold leading-tight text-card-foreground">{incident.endpoint.name}</h3>
              <p className="mt-0.5 truncate text-[10px] leading-tight text-muted-foreground">{incident.detail.message}</p>
            </div>
            <div className="mt-1 flex min-w-0 items-center gap-1.5">
              <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-destructive/15 text-[7px] font-semibold text-destructive">!</span>
              <span className="truncate text-[9px] font-medium text-card-foreground">{incident.status ? `HTTP ${incident.status}` : "No HTTP response"}</span>
              <span className="truncate text-[9px] text-muted-foreground">· {incident.endpoint.url}</span>
            </div>
          </div>
        ))}
        {Array.from({ length: Math.max(0, 3 - active.length) }).map((_, index) => (
          <div key={`empty-${index}`} className="flex min-h-0 items-center justify-center rounded-lg border border-dashed border-border text-[11px] text-muted-foreground">
            {incidents.length ? "No other active incidents" : "No incidents recorded"}
          </div>
        ))}
      </div>
    </article>
  );
}
