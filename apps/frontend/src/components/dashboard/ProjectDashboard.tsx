"use client";

import { useCallback, useEffect, useState } from "react";
import { AsciiReveal } from "ascii-reveal";
import type { DashboardTab } from "./dashboard_header";
import DashboardTabs from "./dashboard_tabs";
import ProjectLoadingSkeleton from "./project-loading-skeleton";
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

  const changeTab = useCallback((tab: DashboardTab) => {
    setActiveTab(tab);
    window.dispatchEvent(new CustomEvent("signaldesk:dashboard-tab-change", { detail: tab }));
  }, []);

  const loadProject = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const [projectResponse, incidentResponse] = await Promise.all([
        fetch(`/api/projects/${encodeURIComponent(projectId)}`, { cache: "no-store" }),
        fetch(`/api/projects/${encodeURIComponent(projectId)}/incidents`, { cache: "no-store" }),
      ]);
      const [projectPayload, incidentPayload] = await Promise.all([projectResponse.json(), incidentResponse.json()]);
      if (!projectResponse.ok) throw new Error(projectPayload.message || projectPayload.error || "Unable to load project.");
      if (!incidentResponse.ok) throw new Error(incidentPayload.message || incidentPayload.error || "Unable to load incident history.");
      setProject(projectPayload.project);
      window.dispatchEvent(new CustomEvent("signaldesk:project-loaded", { detail: projectPayload.project.name }));
      setIncidents(Array.isArray(incidentPayload.incidents) ? incidentPayload.incidents : []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load project.");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    const handleTabChange = (event: Event) => {
      const tab = (event as CustomEvent<DashboardTab>).detail;
      if (["overview", "endpoints", "incidents", "history", "settings"].includes(tab)) {
        setActiveTab(tab);
      }
    };

    window.addEventListener("signaldesk:dashboard-tab-change", handleTabChange);
    return () => window.removeEventListener("signaldesk:dashboard-tab-change", handleTabChange);
  }, []);

  useEffect(() => {
    setProject(null);
    setIncidents([]);
    setLoading(true);
    void loadProject();
    const timer = window.setInterval(() => void loadProject(true), 15_000);
    return () => window.clearInterval(timer);
  }, [loadProject]);

  if (loading && !project) return <AsciiReveal loading={false} preset="terminal" origin="pointer"><ProjectLoadingSkeleton /></AsciiReveal>;
  if (error && !project) return <main className="min-h-dvh px-6 pt-10 text-sm text-destructive">{error}</main>;
  if (!project) return null;

  return (
    <main className="h-[calc(100dvh-5rem)] min-h-0 overflow-y-auto overscroll-contain text-foreground">
      <div className="mx-auto flex h-full min-h-0 w-full flex-col px-4 pb-4 sm:px-6 lg:px-8">
        {error ? <p role="status" className="mt-3 text-xs text-destructive">{error}</p> : null}
        <div className="mt-4 flex min-h-0 flex-1 flex-col [&>div]:flex [&>div]:min-h-0 [&>div]:flex-1 [&>div]:flex-col">
          <AsciiReveal loading={!project} preset="terminal" origin="pointer">
            <DashboardTabs
              activeTab={activeTab}
              projectId={projectId}
              projectName={project.name}
              projectDescription={project.description ?? ""}
              endpoints={project.endpoints ?? []}
              incidents={incidents}
              onEndpointsChange={(endpoints) => setProject((current) => current ? { ...current, endpoints } : current)}
              onTabChange={changeTab}
              apiKeyPrefix={project.apiKeyPrefix}
              createdAt={project.createdAt}
            />
          </AsciiReveal>
        </div>
      </div>
    </main>
  );
}
