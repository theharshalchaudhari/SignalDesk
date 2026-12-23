import { Activity, Bell, Server, Shield } from "lucide-react";
import MetricCard from "./metric_card";

export default function DashboardMetrics() {
  return (
    <section className="mt-[22px] grid grid-cols-1 gap-[10px] sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        label="Monitored services"
        description="Service inventory from your workspace"
        icon={Server}
        tone="blue"
      />
      <MetricCard
        label="Open incidents"
        description="Incidents requiring investigation"
        icon={Shield}
        tone="red"
      />
      <MetricCard
        label="Failed checks"
        description="Recorded server-side health-check failures"
        icon={Activity}
        tone="purple"
      />
      <MetricCard
        label="User reports"
        description="Issues submitted for team review"
        icon={Bell}
        tone="green"
      />
    </section>
  );
}
