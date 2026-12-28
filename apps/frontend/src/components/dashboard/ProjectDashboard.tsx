"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardHeader, { type DashboardTab } from "./dashboard_header";
import DashboardTabs from "./dashboard_tabs";
import type { MonitoredEndpoint } from "./endpoint/EndpointManager";
import type { OverviewIncident } from "./overview/overview_types";

type Project = {
  _id: string;
  name: string;
  description?: string | null;
  apiKeyPrefix: string;
  endpoints: MonitoredEndpoint[];
  createdAt: string;
};

export default function ProjectDashboard({ projectId }: { projectId: string }) {
  const [project, setProject] = useState<Project | null>(null);
  const [incidents, setIncidents] = useState<OverviewIncident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");

  const loadProject = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const [projectResponse, incidentResponse] = await Promise.all([
        fetch(`/api/projects/${encodeURIComponent(projectId)}`, { cache: "no-store" }),
        fetch(`/api/projects/${encodeURIComponent(projectId)}/incidents`, { cache: "no-store" }),
      ]);
      const [projectPayload, incidentPayload] = await Promise.all([
        projectResponse.json(),
        incidentResponse.json(),
      ]);
      if (!projectResponse.ok) {
        throw new Error(projectPayload.message || projectPayload.error || "Unable to load project.");
      }
      if (!incidentResponse.ok) {
        throw new Error(incidentPayload.message || incidentPayload.error || "Unable to load incident history.");
      }
      setProject(projectPayload.project);
      setIncidents(Array.isArray(incidentPayload.incidents) ? incidentPayload.incidents : []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load project.");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    void loadProject();
    const timer = window.setInterval(() => void loadProject(true), 15_000);
    return () => window.clearInterval(timer);
  }, [loadProject]);

  if (loading && !project) {
    return <main className="min-h-dvh px-6 pt-10 text-sm text-muted-foreground">Loading project monitoring data...</main>;
  }

  if (error && !project) {
    return <main className="min-h-dvh px-6 pt-10 text-sm text-destructive">{error}</main>;
  }

  if (!project) return null;

  return (
    <main className="min-h-dvh text-foreground">
      <DashboardHeader activeTab={activeTab} onTabChange={setActiveTab} showProjectNavigation />
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
        {error ? <p role="status" className="mt-3 text-xs text-destructive">{error}</p> : null}
        <div className="mt-6">
          <DashboardTabs
            activeTab={activeTab}
            projectId={projectId}
            projectName={project.name}
            projectDescription={project.description ?? ""}
            endpoints={project.endpoints ?? []}
            incidents={incidents}
            onEndpointsChange={(endpoints) => setProject((current) => current ? { ...current, endpoints } : current)}
          />
        </div>
      </div>
    </main>
  );
}
