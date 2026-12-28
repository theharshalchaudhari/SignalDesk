"use client";

import { CircleHelp } from "lucide-react";
import type { MonitoredEndpoint } from "../../endpoint/EndpointManager";
import type { OverviewIncident } from "../overview_types";

export default function SummaryCard({ incidents, endpoints }: { incidents: OverviewIncident[]; endpoints: MonitoredEndpoint[] }) {
  const active = incidents.filter((incident) => !incident.resolved).length;
  const recovered = incidents.filter((incident) => incident.resolved).length;
  const downEndpoints = endpoints.filter((endpoint) => endpoint.enabled && (endpoint.currentStatus === "down" || endpoint.currentStatus === "degraded")).length;
  const summary = [
    { label: "Active outages", value: active, color: "bg-chart-5" },
    { label: "Recovered outages", value: recovered, color: "bg-chart-2" },
    { label: "Endpoints down", value: downEndpoints, color: "bg-chart-1" },
  ];

  return (
    <article className="dark flex h-full min-h-0 flex-col rounded-xl border border-border bg-card p-4 sm:p-5">
      <h2 className="text-lg font-semibold leading-none text-card-foreground">Summary</h2>
      <div className="mt-4 flex flex-col gap-2.5">
        {summary.map((item) => (
          <div key={item.label} className="flex min-h-11 items-center justify-between gap-3 rounded-lg border border-border bg-muted px-3 py-2">
            <span className="flex min-w-0 items-center gap-2.5 text-sm font-medium text-card-foreground">
              <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${item.color}`} />
              <span className="truncate">{item.label}</span>
            </span>
            <span className="shrink-0 rounded-md bg-background px-2.5 py-1 text-xs font-medium tabular-nums text-muted-foreground">{item.value.toLocaleString()}</span>
          </div>
        ))}
      </div>
      <p className="mt-auto flex items-start gap-2 pt-5 text-xs leading-relaxed text-muted-foreground">
        <CircleHelp aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
        <span>{endpoints.length} configured endpoints · {incidents.length} recorded incidents</span>
      </p>
    </article>
  );
}
