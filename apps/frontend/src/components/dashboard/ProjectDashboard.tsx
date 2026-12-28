"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import DashboardHeader, { type DashboardTab } from "./dashboard_header";
import DashboardTabs from "./dashboard_tabs";
import type { MonitoredEndpoint } from "./endpoint/EndpointManager";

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");

  const loadProject = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}`,
        { cache: "no-store" },
      );
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || payload.error || "Unable to load project.");
      }
      setProject(payload.project);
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

  return (
    <main className="min-h-dvh text-foreground">
      <DashboardHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        showProjectNavigation
      />
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">

        {loading ? (
          <div className="">
          </div>
        ) : project ? (
          <>

            <div className="mt-6">
              <DashboardTabs
                activeTab={activeTab}
                projectId={projectId}
                projectName={project.name}
                projectDescription={project.description ?? ""}
                endpoints={project.endpoints ?? []}
                onEndpointsChange={(endpoints) =>
                  setProject((current) => current ? { ...current, endpoints } : current)
                }
              />
            </div>
          </>
        ) : null}
      </div>
    </main>
  );
}
