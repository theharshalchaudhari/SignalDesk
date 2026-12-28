"use client";

import { ArrowDownRight, ArrowUpRight, CircleAlert } from "lucide-react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { MonitoredEndpoint } from "../../endpoint/EndpointManager";
import type { OverviewIncident } from "../overview_types";

interface DashboardIntroProps {
  projectName: string;
  projectDescription?: string;
  endpoints: MonitoredEndpoint[];
  incidents: OverviewIncident[];
}

function durationLabel(milliseconds: number) {
  const hours = milliseconds / 3_600_000;
  return hours >= 24 ? `${(hours / 24).toFixed(1)}d` : `${hours.toFixed(1)}h`;
}

export default function DashboardIntro({ projectName, endpoints, incidents }: DashboardIntroProps) {
  const enabled = endpoints.filter((endpoint) => endpoint.enabled);
  const healthy = enabled.filter((endpoint) => endpoint.currentStatus === "healthy").length;
  const down = enabled.filter((endpoint) => endpoint.currentStatus === "down" || endpoint.currentStatus === "degraded").length;
  const unknown = enabled.filter((endpoint) => !endpoint.currentStatus || endpoint.currentStatus === "unknown").length;
  const resolved = incidents.filter((incident) => incident.resolved);
  const active = incidents.filter((incident) => !incident.resolved);
  const now = Date.now();
  const downtime = incidents.reduce((total, incident) => total + (incident.resolveDurationMs ?? (incident.resolved ? 0 : Math.max(0, now - new Date(incident.startedAt).getTime()))), 0);
  const responseTimes = enabled.map((endpoint) => endpoint.lastResponseTimeMs).filter((value): value is number => typeof value === "number");
  const averageResponse = responseTimes.length ? Math.round(responseTimes.reduce((sum, value) => sum + value, 0) / responseTimes.length) : null;
  const total = enabled.length || 1;
  const usage = [
    { label: "Healthy endpoints", value: Math.round((healthy / total) * 100), color: "bg-chart-2" },
    { label: "Down / degraded", value: Math.round((down / total) * 100), color: "bg-primary" },
    { label: "Awaiting first check", value: Math.round((unknown / total) * 100), color: "bg-muted-foreground" },
    { label: "Disabled endpoints", value: endpoints.length ? Math.round((endpoints.filter((endpoint) => !endpoint.enabled).length / endpoints.length) * 100) : 0, color: "bg-muted-foreground/50" },
  ];
  const highlights = [
    { value: String(active.length), label: "Active outages", change: `${resolved.length} recovered`, positive: active.length === 0 },
    { value: durationLabel(downtime), label: "Recorded downtime", change: "Total in history", positive: false },
    { value: averageResponse === null ? "—" : String(averageResponse), label: "Avg response (ms)", change: `${responseTimes.length} reporting`, positive: true },
  ];

  return (
    <section className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-end">
      <div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-full bg-muted p-3 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="size-4" />
          </Link>
          <h1 className="text-3xl font-normal leading-tight tracking-tight text-foreground sm:text-4xl">
            Project : <span className="text-primary">{projectName}</span>
          </h1>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-2">
          {usage.map((item) => (
            <div key={item.label}>
              <div className="mb-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>{item.label}</span><span>{item.value}%</span>
              </div>
              <div className="h-8 overflow-hidden rounded-full bg-muted" role="meter" aria-label={item.label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={item.value}>
                <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.value}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3 sm:gap-5 lg:pl-2">
        {highlights.map((item, index) => {
          const TrendIcon = item.positive ? ArrowUpRight : ArrowDownRight;
          return (
            <div key={item.label} className="min-w-0">
              <div className="flex items-center gap-2">
                <span className={`flex size-5 shrink-0 items-center justify-center rounded-full ${item.positive ? "bg-primary text-primary-foreground" : "bg-destructive text-destructive-foreground"}`}>
                  {index === 0 ? <CircleAlert size={12} /> : <TrendIcon size={12} strokeWidth={2.5} />}
                </span>
                <span className="text-xs font-medium text-foreground">{item.change}</span>
              </div>
              <p className="mt-1 text-3xl font-light leading-none tracking-tight text-foreground sm:text-4xl">{item.value}</p>
              <p className="mt-1 text-xs leading-4 text-muted-foreground">{item.label}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
