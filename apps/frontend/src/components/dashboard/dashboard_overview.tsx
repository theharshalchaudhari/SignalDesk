"use client";

import DashboardHeader from "./dashboard_header";
import ProjectWorkspace from "./ProjectWorkspace";

export default function DashboardOverview() {
  return (
    <main className="min-h-dvh text-foreground">
      <DashboardHeader activeTab="overview" onTabChange={() => undefined} />
      <div className="mx-auto w-full max-w-[1600px] px-4 pb-10 pt-5 sm:px-6 lg:px-8">
        <ProjectWorkspace />
      </div>
    </main>
  );
}
