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

  const loadProject = useCallback(async () => {
    setLoading(true);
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
  }, [loadProject]);

  return (
    <main className="min-h-dvh text-foreground">
      <DashboardHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        showProjectNavigation
      />
      <div className="mx-auto w-full px-4 pb-10 pt-5 sm:px-6 lg:px-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          All projects
        </Link>

        {loading ? (
          <div className="mt-5 space-y-4">
            <div className="h-8 w-64 animate-pulse rounded-lg bg-muted" />
            <div className="h-36 animate-pulse rounded-xl bg-muted" />
          </div>
        ) : error && !project ? (
          <div className="mt-5 rounded-xl border border-border bg-card p-6">
            <p className="text-sm text-destructive">{error}</p>
            <button
              type="button"
              onClick={() => void loadProject()}
              className="mt-3 text-sm text-primary"
            >
              Try again
            </button>
          </div>
        ) : project ? (
          <>
            <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                  {project.name}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  {project.description || "Application monitoring project"}
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
                <ShieldCheck className="size-4 text-emerald-500" />
                Project API key: {project.apiKeyPrefix}...
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-4 text-sm text-destructive">
                {error}
              </p>
            )}

            <div className="mt-6">
              <DashboardTabs
                activeTab={activeTab}
                projectId={projectId}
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
