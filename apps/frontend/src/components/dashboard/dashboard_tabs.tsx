"use client";

import dynamic from "next/dynamic";
import type { DashboardTab } from "./dashboard_header";
import type { MonitoredEndpoint } from "./endpoint/EndpointManager";
import type { OverviewIncident } from "./overview/overview_types";
const ProjectSettings = dynamic(() => import("./settings/settings"), {
  loading: () => <div className="min-h-72 flex-1 animate-pulse rounded-2xl border border-border bg-card/50" />,
});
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
