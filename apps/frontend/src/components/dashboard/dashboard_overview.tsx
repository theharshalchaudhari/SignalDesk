"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  Bell,
  ChevronDown,
  Clock3,
  Gauge,
  Layers3,
  RefreshCw,
  Server,
  Shield,
} from "lucide-react";
import { useAuthSession } from "@/components/auth/AuthProvider";

const navigation = [
  { label: "Overview", href: "#overview", icon: Gauge },
  { label: "Services", href: "#services", icon: Server },
  { label: "Incidents", href: "#incidents", icon: Shield },
  { label: "Activity", href: "#activity", icon: Activity },
];

type IconComponent = typeof Server;

function MetricCard({
  label,
  description,
  icon: Icon,
  tone,
}: {
  label: string;
  description: string;
  icon: IconComponent;
  tone: "blue" | "red" | "purple" | "green";
}) {
  const toneClass = {
    blue: "bg-accent text-accent-foreground",
    red: "bg-primary/12 text-primary",
    purple: "bg-muted text-muted-foreground",
    green: "bg-secondary text-secondary-foreground",
  }[tone];

  return (
    <article className="sd-panel flex min-h-[122px] flex-col justify-between rounded-[15px] border p-4 sm:p-[17px]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] leading-5 text-muted-foreground">{label}</p>
        <span className={`flex size-9 shrink-0 items-center justify-center rounded-[10px] ${toneClass}`}>
          <Icon size={17} strokeWidth={1.7} />
        </span>
      </div>
      <p className="text-[29px] font-semibold leading-none tracking-tight text-card-foreground">—</p>
      <p className="text-[11px] leading-[17px] text-muted-foreground/75">{description}</p>
    </article>
  );
}

function PanelHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: string;
}) {
  return (
    <div className="flex min-h-[35px] items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-[13px] font-semibold leading-5 text-card-foreground">{title}</h2>
        <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground/75">{description}</p>
      </div>
      {action ? (
        <span className="shrink-0 rounded-full border border-border px-2.5 py-[5px] text-[10px] leading-none text-muted-foreground">
          {action}
        </span>
      ) : null}
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  className = "",
}: {
  icon: IconComponent;
  title: string;
  description: string;
  className?: string;
}) {
  return (
    <div className={`flex flex-1 flex-col items-center justify-center px-4 text-center ${className}`}>
      <span className="flex size-10 items-center justify-center rounded-[13px] border border-border bg-muted text-muted-foreground">
        <Icon size={18} strokeWidth={1.6} />
      </span>
      <h3 className="mt-3 text-[12px] font-medium leading-5 text-card-foreground">{title}</h3>
      <p className="mt-1 max-w-[290px] text-[10px] leading-[16px] text-muted-foreground/75">{description}</p>
    </div>
  );
}

function DashboardPanel({
  title,
  description,
  action,
  icon,
  emptyTitle,
  emptyDescription,
  id,
  className,
  emptyClassName = "",
}: {
  title: string;
  description: string;
  action?: string;
  icon: IconComponent;
  emptyTitle: string;
  emptyDescription: string;
  id?: string;
  className: string;
  emptyClassName?: string;
}) {
  return (
    <article id={id} className={`sd-panel flex min-h-0 flex-col rounded-[15px] border p-4 sm:p-[17px] ${className}`}>
      <PanelHeader title={title} description={description} action={action} />
      <EmptyState
        icon={icon}
        title={emptyTitle}
        description={emptyDescription}
        className={emptyClassName}
      />
    </article>
  );
}

export default function DashboardOverview() {
  const { sessionUser, sessionStatus, refreshSession } = useAuthSession();
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadSession = useCallback(async () => {
    setRefreshError(null);
    setRefreshing(true);
    try {
      await refreshSession();
    } catch (error) {
      setRefreshError(
        error instanceof Error ? error.message : "Unable to verify the current session.",
      );
    } finally {
      setRefreshing(false);
    }
  }, [refreshSession]);

  const initials =
    sessionUser?.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "—";

  const sessionLabel =
    sessionStatus === "authenticated"
      ? "Authenticated"
      : sessionStatus === "unavailable"
        ? "Unavailable"
        : sessionStatus === "unauthenticated"
          ? "Signed out"
          : "Verifying";

  return (
    <main
      id="overview"
      className="signaldesk-dashboard min-h-dvh bg-background text-foreground"
    >
      <header className="sticky top-0 z-30 h-[70px] border-b border-border bg-card">
        <div className="mx-auto flex h-full max-w-[1234px] items-center justify-between gap-4 px-4 sm:px-5">
          <Link href="/" aria-label="SignalDesk home" className="flex shrink-0 items-center">
            <Image
              src="/Logo.svg"
              alt="SignalDesk"
              width={909}
              height={226}
              priority
              className="h-[27px] w-auto object-contain"
            />
          </Link>

          <nav
            aria-label="Dashboard navigation"
            className="hidden items-center gap-0.5 rounded-full border border-border bg-muted/60 p-[3px] md:flex"
          >
            {navigation.map(({ label, href, icon: Icon }, index) => (
              <a
                key={label}
                href={href}
                aria-current={index === 0 ? "page" : undefined}
                className={`inline-flex h-[30px] items-center gap-[7px] rounded-full px-[13px] text-[10px] transition-colors ${
                  index === 0
                    ? "bg-accent text-white"
                    : "text-muted-foreground hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <Icon size={12} strokeWidth={1.8} />
                {label}
              </a>
            ))}
          </nav>

          <div className="flex min-w-0 items-center gap-2.5">
            <span className="hidden text-[10px] text-muted-foreground sm:inline">Workspace</span>
            <span className="flex size-[31px] shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-muted text-[10px] font-semibold text-foreground">
              {initials}
            </span>
            <div className="hidden min-w-0 sm:block">
              <p className="max-w-[132px] truncate text-[10px] font-medium leading-[15px] text-card-foreground">
                {sessionUser?.fullName || "Checking session"}
              </p>
              <p className="max-w-[132px] truncate text-[9px] leading-[13px] text-muted-foreground/75">
                {sessionUser?.email || " "}
              </p>
            </div>
            <ChevronDown size={13} className="hidden shrink-0 text-muted-foreground sm:block" />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1234px] px-4 pb-8 pt-[25px] sm:px-5">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-[10px] leading-4 text-muted-foreground">
              <span>Workspace</span>
              <span className="text-muted-foreground/60">/</span>
              <span className="text-foreground">Overview</span>
            </div>
            <h1 className="mt-[9px] text-[25px] font-semibold leading-[32px] tracking-[-0.7px] text-foreground">
              Welcome back, {sessionStatus === "authenticated" ? sessionUser?.fullName.split(/\s+/)[0] : "…"}
            </h1>
            <p className="mt-[3px] text-[11px] leading-[17px] text-muted-foreground">
              Monitor service health and coordinate incident response.
            </p>
          </div>

          <div className="flex items-center gap-1.5 pb-[1px]">
            <span className="inline-flex h-[30px] items-center gap-[7px] rounded-full border border-border bg-muted/60 px-[11px] text-[10px] text-[var(--muted-foreground)]">
              <span
                className={`size-[7px] rounded-full ${
                  sessionStatus === "authenticated"
                    ? "bg-emerald-500"
                    : sessionStatus === "unavailable"
                      ? "bg-primary"
                      : "bg-muted-foreground"
                }`}
              />
              {sessionLabel}
            </span>
            <button
              type="button"
              onClick={() => void loadSession()}
              disabled={refreshing || sessionStatus === "checking"}
              aria-label="Refresh session"
              className="flex size-[32px] items-center justify-center rounded-full border border-border bg-muted/60 text-[var(--muted-foreground)] transition-colors hover:text-white disabled:cursor-wait disabled:opacity-50"
            >
              <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
            </button>
          </div>
        </section>

        {refreshError || sessionStatus === "unavailable" ? (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 p-3.5">
            <AlertCircle size={16} className="mt-0.5 shrink-0 text-destructive" />
            <div>
              <p className="text-xs font-medium text-foreground">Session verification unavailable</p>
              <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
                {refreshError || "The API could not verify your session. Check backend and database connectivity."}
              </p>
            </div>
          </div>
        ) : null}

        <section className="mt-[22px] grid grid-cols-1 gap-[10px] sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Monitored services" description="Service inventory from your workspace" icon={Server} tone="blue" />
          <MetricCard label="Open incidents" description="Incidents requiring investigation" icon={Shield} tone="red" />
          <MetricCard label="Failed checks" description="Recorded server-side health-check failures" icon={Activity} tone="purple" />
          <MetricCard label="User reports" description="Issues submitted for team review" icon={Bell} tone="green" />
        </section>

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
          <article className="sd-panel flex min-h-[210px] flex-col rounded-[15px] border p-4 sm:p-[17px]">
            <PanelHeader title="Workspace connection" description="Current application connectivity" />
            <div className="mt-5 space-y-[15px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[10px] text-muted-foreground">Authentication</span>
                <span className="text-[10px] text-muted-foreground">
                  {sessionStatus === "authenticated" ? "Verified" : sessionStatus === "unavailable" ? "Unavailable" : "Checking"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[10px] text-muted-foreground">MongoDB user profile</span>
                <span className="text-[10px] text-muted-foreground">
                  {sessionStatus === "authenticated" ? "Verified" : sessionStatus === "unavailable" ? "Unavailable" : "Checking"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[10px] text-muted-foreground">Real-time event stream</span>
                <span className="text-[10px] text-muted-foreground/75">Not connected</span>
              </div>
              <p className="rounded-[10px] border border-border bg-muted/60 px-3 py-[10px] text-[10px] leading-[16px] text-muted-foreground">
                Firebase identity and the MongoDB user profile are checked through the shared application session. Service, incident and monitoring metrics will appear when their data endpoints are connected.
              </p>
            </div>
          </article>
        </section>

        <footer className="mt-[22px] flex flex-col justify-between gap-2 border-t border-border pt-[14px] text-[9px] text-muted-foreground/70 sm:flex-row">
          <span>SignalDesk · Application monitoring and incident management</span>
          <span>Workspace overview</span>
        </footer>
      </div>

      <style jsx>{`
        .signaldesk-dashboard .sd-panel {
          background: var(--card);
          border-color: var(--border);
        }
      `}</style>
    </main>
  );
}
