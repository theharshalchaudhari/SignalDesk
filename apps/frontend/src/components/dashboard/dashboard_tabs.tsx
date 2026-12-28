"use client";

import type { DashboardTab } from "./dashboard_header";
import type { IncidentFrequencyPoint } from "./overview/section2/Incident_Frequency";
import type { MonitoredEndpoint } from "./endpoint/EndpointManager";

import EndpointManager from "./endpoint/EndpointManager";
import IncidentLog from "./endpoint/IncidentLog";
import AssistantPanel from "./overview/section3/Ai_Chat_Card";
import TeamPreview from "./teams";
import ActiveIncidents from "./overview/section3/Active_Incidents";
import IncidentStatistics from "./overview/section3/statistics_card";
import DashboardIntro from "./overview/section1/dashboard_intro";
import SummaryCard from "./overview/section2/summary_card";
import IncidentFrequency from "./overview/section2/Incident_Frequency";
import SecurityInsights from "./overview/section2/Security_Insights";

interface DashboardTabsProps {
  activeTab?: DashboardTab;
  incidentFrequencyData?: IncidentFrequencyPoint[];
  projectId: string;
  projectName: string;
  projectDescription?: string;
  endpoints: MonitoredEndpoint[];
  onEndpointsChange: (endpoints: MonitoredEndpoint[]) => void;
}

export default function DashboardTabs({
  activeTab = "overview",
  incidentFrequencyData = [],
  projectId,
  projectName,
  projectDescription,
  endpoints,
  onEndpointsChange,
}: DashboardTabsProps) {
  switch (activeTab) {
    case "overview":
      return (
        <div>
          <DashboardIntro projectName={projectName} projectDescription={projectDescription} />

          <div className="mt-6 grid gap-4 lg:min-h-[clamp(20rem,42svh,30rem)] lg:grid-cols-[minmax(12rem,0.22fr)_minmax(0,1fr)_minmax(11rem,0.2fr)]">
            <SummaryCard />
            <IncidentFrequency data={incidentFrequencyData} />
            <SecurityInsights />
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[1.45fr_0.78fr_1.05fr]">
            <ActiveIncidents />
            <IncidentStatistics />
            <AssistantPanel />
          </div>
        </div>
      );

    case "endpoints":
      return (
        <EndpointManager
          projectId={projectId}
          endpoints={endpoints}
          onEndpointsChange={onEndpointsChange}
        />
      );

    case "incidents":
      return <IncidentLog projectId={projectId} />;

    case "metrics":
      return <div />;

    case "history":
      return <div />;

    case "teams":
      return <TeamPreview />;

    default:
      return null;
  }
}
