"use client";

import dynamic from "next/dynamic";
import { CalendarDays, Fingerprint, Globe2, Info, Server } from "lucide-react";
import type { DashboardTab } from "./dashboard_header";
import type { MonitoredEndpoint } from "./endpoint/EndpointManager";
import type { OverviewIncident } from "./overview/overview_types";
const EndpointManager = dynamic(() => import("./endpoint/EndpointManager"));
const IncidentLog = dynamic(() => import("./endpoint/IncidentLog"));
const AssistantPanel = dynamic(() => import("./overview/section3/Ai_Chat_Card"));
const ActiveIncidents = dynamic(() => import("./overview/section3/Active_Incidents"));
const IncidentStatistics = dynamic(() => import("./overview/section3/statistics_card"));
const DashboardIntro = dynamic(() => import("./overview/section1/dashboard_intro"));
const SummaryCard = dynamic(() => import("./overview/section2/summary_card"));
const IncidentFrequency = dynamic(() => import("./overview/section2/Incident_Frequency"));
const SecurityInsights = dynamic(() => import("./overview/section2/Security_Insights"));

interface DashboardTabsProps {
  activeTab?: DashboardTab;
  projectId: string;
  projectName: string;
  projectDescription?: string;
  endpoints: MonitoredEndpoint[];
  incidents: OverviewIncident[];
  onEndpointsChange: (endpoints: MonitoredEndpoint[]) => void;
  onTabChange: (tab: DashboardTab) => void;
  apiKeyPrefix?: string;
  createdAt?: string;
}

function ProjectSettings({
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

export default function DashboardTabs({
  activeTab = "overview",
  projectId,
  projectName,
  projectDescription,
  endpoints,
  incidents,
  onEndpointsChange,
  onTabChange,
  apiKeyPrefix,
  createdAt,
}: DashboardTabsProps) {
  switch (activeTab) {
    case "overview":
      return (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="shrink-0">
            <DashboardIntro projectName={projectName} projectDescription={projectDescription} endpoints={endpoints} incidents={incidents} />
          </div>
          <div className="mt-4 grid min-h-[280px] flex-1 gap-4 lg:min-h-0 lg:grid-cols-[minmax(12rem,0.22fr)_minmax(0,1fr)_minmax(11rem,0.2fr)]">
            <SummaryCard incidents={incidents} endpoints={endpoints} />
            <IncidentFrequency incidents={incidents} endpoints={endpoints} />
            <SecurityInsights endpoints={endpoints} incidents={incidents} />
          </div>
          <div className="mt-4 grid min-h-[260px] flex-1 gap-4 lg:min-h-0 lg:grid-cols-[1.45fr_0.78fr_1.05fr]">
            <ActiveIncidents incidents={incidents} onViewAll={() => onTabChange("incidents")} />
            <IncidentStatistics incidents={incidents} />
            <AssistantPanel />
          </div>
        </div>
      );
    case "endpoints":
      return <EndpointManager projectId={projectId} endpoints={endpoints} onEndpointsChange={onEndpointsChange} />;
    case "incidents":
      return <IncidentLog projectId={projectId} mode="active" />;
    case "history":
      return <IncidentLog projectId={projectId} mode="history" />;
    case "settings":
      return (
        <ProjectSettings
          projectId={projectId}
          projectName={projectName}
          projectDescription={projectDescription}
          endpoints={endpoints}
          apiKeyPrefix={apiKeyPrefix}
          createdAt={createdAt}
        />
      );
    default:
      return null;
  }
}
