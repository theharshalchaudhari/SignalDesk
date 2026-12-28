"use client";

import { useCallback, useState } from "react";
import DashboardHeader from "./dashboard_header";
import ProjectWorkspace from "./ProjectWorkspace";

export default function DashboardOverview() {
  const [openCreateProject, setOpenCreateProject] = useState<(() => void) | null>(null);
  const registerCreateProject = useCallback((open: () => void) => setOpenCreateProject(() => open), []);

  return (
    <main className="min-h-dvh text-foreground">
      <DashboardHeader
        activeTab="overview"
        onTabChange={() => undefined}
        onCreateProject={() => openCreateProject?.()}
      />
      <div className="mx-auto w-full px-4 pb-10 pt-5 sm:px-6 lg:px-8">
        <ProjectWorkspace onCreateProject={registerCreateProject} />
      </div>
    </main>
  );
}
