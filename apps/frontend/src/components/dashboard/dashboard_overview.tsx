"use client";

import dynamic from "next/dynamic";

const ProjectWorkspace = dynamic(() => import("./ProjectWorkspace"));

export default function DashboardOverview() {
  return (
    <main className="min-h-dvh text-foreground">
      <div className="mx-auto w-full px-4 pb-10 pt-5 sm:px-6 lg:px-8">
        <ProjectWorkspace />
      </div>
    </main>
  );
}
