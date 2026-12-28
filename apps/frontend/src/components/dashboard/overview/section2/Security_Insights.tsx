"use client";

import { ArrowUpRight } from "lucide-react";
import type { MonitoredEndpoint } from "../../endpoint/EndpointManager";
import type { OverviewIncident } from "../overview_types";

export default function SecurityInsights({ endpoints, incidents }: { endpoints: MonitoredEndpoint[]; incidents: OverviewIncident[] }) {
  const active = incidents.filter((incident) => !incident.resolved).sort((a, b) => new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime());
  const affected = endpoints.filter((endpoint) => endpoint.enabled && (endpoint.currentStatus === "down" || endpoint.currentStatus === "degraded"));
  const headline = active[0];
  const title = headline ? `${headline.endpoint.name} is unavailable` : affected.length ? `${affected.length} endpoints need attention` : endpoints.length ? "No active endpoint outages" : "No endpoint data yet";
  const description = headline ? headline.detail.message : affected.length ? "Review the endpoint health details and recent checks to investigate the current failures." : endpoints.length ? "All enabled endpoints are currently reporting healthy status. New outage findings will appear here." : "Add monitored endpoints to begin collecting health and incident data.";

  return (
    <article className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-primary p-4 text-primary-foreground sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="truncate text-lg font-semibold">Security insight</h2>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-foreground">
          <ArrowUpRight className="size-5 text-black" />
        </span>
      </div>
      <div className="mt-4 min-w-0">
        <h3 className="text-sm font-semibold leading-snug">{title}</h3>
        <p className="mt-2 text-xs leading-relaxed text-primary-foreground/80">{description}</p>
      </div>
      <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
        <div className="col-span-2 rounded-lg border border-primary-foreground/15 bg-primary-foreground/5 px-3 py-3">
          <p className="text-xs text-primary-foreground/80">{active.length} unresolved · {affected.length} currently unhealthy</p>
        </div>
      </div>
    </article>
  );
}
