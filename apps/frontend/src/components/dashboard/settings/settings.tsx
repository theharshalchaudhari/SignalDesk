"use client";

import { MonitoredEndpoint } from "../endpoint/EndpointManager";
import { CalendarDays, Fingerprint, Globe2, Info, Server } from "lucide-react";

export default function ProjectSettings({
  projectId,
  projectName,
  projectDescription,
  endpoints,
  apiKeyPrefix,
  createdAt,
}: {
  projectId: string;
  projectName: string;
  projectDescription?: string;
  endpoints: MonitoredEndpoint[];
  apiKeyPrefix?: string;
  createdAt?: string;
}) {
  const details = [
    { label: "Project name", value: projectName, icon: Info },
    { label: "Project ID", value: projectId, icon: Fingerprint },
    { label: "API key prefix", value: apiKeyPrefix || "Not available", icon: Server },
    { label: "Configured endpoints", value: String(endpoints.length), icon: Globe2 },
    { label: "Created", value: createdAt ? new Date(createdAt).toLocaleString() : "Not available", icon: CalendarDays },
  ];

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Project settings</h2>
        <p className="mt-1 text-sm text-muted-foreground">Basic project information and monitoring configuration.</p>
      </div>
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-sm font-semibold text-foreground">Project details</h3>
        <p className="mt-1 text-sm text-muted-foreground">{projectDescription || "No project description has been added."}</p>
        <div className="mt-5 divide-y divide-border">
          {details.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="flex items-center gap-2 text-sm text-muted-foreground"><Icon className="size-4" />{label}</div>
              <span className="max-w-full break-all text-right text-sm font-medium text-foreground">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}