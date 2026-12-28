"use client";

import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import DashboardHeader, { type DashboardTab } from "@/components/dashboard/dashboard_header";
import { AsciiReveal } from "ascii-reveal";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [projectName, setProjectName] = useState("Project");
  const projectId = pathname.match(/^\/dashboard\/([^/]+)/)?.[1] ?? null;
  const showProjectNavigation = Boolean(projectId);

  useEffect(() => {
    setActiveTab("overview");
    setProjectName("Project");

    if (!projectId) return;

    let cancelled = false;
    const id = projectId;

    async function loadProjectName() {
      try {
        const response = await fetch(`/api/projects/${encodeURIComponent(id)}`, { cache: "no-store" });
        if (!response.ok) return;
        const payload = await response.json();
        if (!cancelled && typeof payload.project?.name === "string") {
          setProjectName(payload.project.name);
        }
      } catch {
        if (!cancelled) setProjectName("Project");
      }
    }

    void loadProjectName();
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  useEffect(() => {
    const handleTabChange = (event: Event) => {
      const tab = (event as CustomEvent<DashboardTab>).detail;
      if (["overview", "endpoints", "incidents", "history", "settings"].includes(tab)) {
        setActiveTab(tab);
      }
    };

    const handleProjectLoaded = (event: Event) => {
      const name = (event as CustomEvent<string>).detail;
      if (typeof name === "string" && name.trim()) setProjectName(name);
    };

    window.addEventListener("signaldesk:dashboard-tab-change", handleTabChange);
    window.addEventListener("signaldesk:project-loaded", handleProjectLoaded);
    return () => {
      window.removeEventListener("signaldesk:dashboard-tab-change", handleTabChange);
      window.removeEventListener("signaldesk:project-loaded", handleProjectLoaded);
    };
  }, []);

  const handleTabChange = useCallback((tab: DashboardTab) => {
    setActiveTab(tab);
    window.dispatchEvent(new CustomEvent("signaldesk:dashboard-tab-change", { detail: tab }));
  }, []);

  const handleCreateProject = useCallback(() => {
    window.dispatchEvent(new Event("signaldesk:open-create-project"));
  }, []);

  return (
    <>
      <DashboardHeader
        activeTab={activeTab}
        onTabChange={handleTabChange}
        showProjectNavigation={showProjectNavigation}
        projectName={projectName}
        onCreateProject={handleCreateProject}
      />
      {showProjectNavigation ? children : (
        <AsciiReveal key={pathname} loading={false} preset="terminal" origin="pointer">
          {children}
        </AsciiReveal>
      )}
    </>
  );
}
