import { Activity, Clock3, Layers3, Server, Shield } from "lucide-react";
import DashboardPanel from "./dashboard_panel";
import WorkspaceConnection from "./workspace_connection";

type SessionStatus = "checking" | "authenticated" | "unauthenticated" | "unavailable";

export default function DashboardSections({
  status,
  hasUser,
}: {
  status: SessionStatus;
  hasUser: boolean;
}) {
  return (
    <>
      <section className="mt-[17px] grid gap-[17px] xl:grid-cols-[1.65fr_0.85fr]">
        <DashboardPanel
          title="Service health"
          description="Current state of registered application services"
          action="Live inventory"
          icon={Server}
          emptyTitle="Service data is not connected yet"
          emptyDescription="Registered services and their latest health checks will appear here when the services API is available."
          className="min-h-[236px]"
        />
        <DashboardPanel
          title="Incident status"
          description="Open incidents grouped by lifecycle state"
          icon={Shield}
          emptyTitle="No incident feed available"
          emptyDescription="Incident counts and status distribution will appear after the incident data endpoint is connected."
          className="min-h-[236px]"
        />
      </section>

      <section className="mt-[17px] grid gap-[17px] xl:grid-cols-2">
        <DashboardPanel
          id="services"
          title="Registered services"
          description="Services configured for automated monitoring"
          icon={Layers3}
          emptyTitle="Service inventory is empty"
          emptyDescription="This view will list service name, environment, endpoint, current state and latest check time from MongoDB."
          className="min-h-[254px]"
        />
        <DashboardPanel
          id="incidents"
          title="Active incidents"
          description="Incidents currently moving through response"
          action="Incident queue"
          icon={Clock3}
          emptyTitle="Incident records are not connected"
          emptyDescription="Open, acknowledged, investigating and mitigating incidents will be listed here from the incident store."
          className="min-h-[254px]"
        />
      </section>

      <section id="activity" className="mt-[17px] grid gap-[17px] xl:grid-cols-[1.35fr_0.65fr]">
        <DashboardPanel
          title="Monitoring history"
          description="Historical health-check outcomes and response times"
          action="History"
          icon={Activity}
          emptyTitle="Monitoring history will appear here"
          emptyDescription="Historical check outcomes and response times will appear here when monitoring records are available."
          className="min-h-[210px]"
        />
        <WorkspaceConnection status={status} hasUser={hasUser} />
      </section>
    </>
  );
}
