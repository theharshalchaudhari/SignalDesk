
"use client";

import { useState } from "react";
import DashboardHeader, {
  type DashboardTab,
} from "./dashboard_header";
import DashboardIntro from "./dashboard_intro";
import DashboardMetrics from "./dashboard_metrics";
import DashboardSections from "./dashboard_sections";

export default function DashboardOverview() {
  const [activeTab, setActiveTab] =
    useState<DashboardTab>("overview");

  return (
    <main className="min-h-dvh text-white">
      <DashboardHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <div className="mx-auto w-full px-4 pb-8 pt-1 sm:px-6 lg:px-7">
        {activeTab === "overview" ? (
          <>
            <DashboardIntro />
            <DashboardMetrics />
            <DashboardSections activeTab="overview" />
          </>
        ) : activeTab === "incidents" || activeTab === "teams" ? (
          <DashboardSections activeTab={activeTab} />
        ) : (
          <DashboardMetrics />
        )}
      </div>
    </main>
  );
}
