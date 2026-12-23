"use client";

import { useCallback, useState } from "react";
import type { CSSProperties } from "react";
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
    blue: "bg-[#343b78]/45 text-[#8794ff]",
    red: "bg-[#692b3a]/45 text-[#ed7185]",
    purple: "bg-[#393447]/70 text-[#b5a9d9]",
    green: "bg-[#174b40]/55 text-[#54d7b0]",
  }[tone];

  return (
    <article className="sd-panel flex min-h-[122px] flex-col justify-between rounded-[15px] border p-4 sm:p-[17px]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] leading-5 text-[var(--sd-muted)]">{label}</p>
        <span className={`flex size-9 shrink-0 items-center justify-center rounded-[10px] ${toneClass}`}>
          <Icon size={17} strokeWidth={1.7} />
        </span>
      </div>
      <p className="text-[29px] font-semibold leading-none tracking-tight text-[var(--sd-foreground)]">—</p>
      <p className="text-[11px] leading-[17px] text-[var(--sd-subtle)]">{description}</p>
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
        <h2 className="text-[13px] font-semibold leading-5 text-[var(--sd-foreground)]">{title}</h2>
        <p className="mt-0.5 text-[11px] leading-4 text-[var(--sd-subtle)]">{description}</p>
      </div>
      {action ? (
        <span className="shrink-0 rounded-full border border-[var(--sd-border)] px-2.5 py-[5px] text-[10px] leading-none text-[var(--sd-muted)]">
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
      <span className="flex size-10 items-center justify-center rounded-[13px] border border-[var(--sd-border)] bg-[var(--sd-icon-surface)] text-[var(--sd-muted)]">
        <Icon size={18} strokeWidth={1.6} />
      </span>
      <h3 className="mt-3 text-[12px] font-medium leading-5 text-[var(--sd-foreground)]">{title}</h3>
      <p className="mt-1 max-w-[290px] text-[10px] leading-[16px] text-[var(--sd-subtle)]">{description}</p>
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
      .split(/\\s+/)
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
      className="signaldesk-dashboard min-h-dvh bg-[var(--sd-bg)] text-[var(--sd-foreground)]"
      style={{
        "--sd-bg": "#111117",
        "--sd-header": "#14141b",
        "--sd-panel": "#1a1922",
        "--sd-border": "#32313e",
        "--sd-foreground": "#f1f0f5",
        "--sd-muted": "#aaa7b8",
        "--sd-subtle": "#858295",
        "--sd-icon-surface": "#22212c",
      } as CSSProperties}
    >
      <header className="sticky top-0 z-30 h-[70px] border-b border-[var(--sd-border)] bg-[var(--sd-header)]">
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
            className="hidden items-center gap-0.5 rounded-full border border-[var(--sd-border)] bg-[#1b1a23] p-[3px] md:flex"
          >
            {navigation.map(({ label, href, icon: Icon }, index) => (
              <a
                key={label}
                href={href}
                aria-current={index === 0 ? "page" : undefined}
                className={`inline-flex h-[30px] items-center gap-[7px] rounded-full px-[13px] text-[10px] transition-colors ${
                  index === 0
                    ? "bg-[#393744] text-white"
                    : "text-[#aaa7b7] hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <Icon size={12} strokeWidth={1.8} />
                {label}
              </a>
            ))}
          </nav>

          <div className="flex min-w-0 items-center gap-2.5">
            <span className="hidden text-[10px] text-[#8f8c9e] sm:inline">Workspace</span>
            <span className="flex size-[31px] shrink-0 items-center justify-center rounded-full border border-[#484653] bg-[#292833] text-[10px] font-semibold text-[#e8e6ef]">
              {initials}
            </span>
            <div className="hidden min-w-0 sm:block">
              <p className="max-w-[132px] truncate text-[10px] font-medium leading-[15px] text-[#f0eff4]">
                {sessionUser?.fullName || "Checking session"}
              </p>
              <p className="max-w-[132px] truncate text-[9px] leading-[13px] text-[#858295]">
                {sessionUser?.email || " "}
              </p>
            </div>
            <ChevronDown size={13} className="hidden shrink-0 text-[#8f8c9e] sm:block" />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1234px] px-4 pb-8 pt-[25px] sm:px-5">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-[10px] leading-4 text-[#8e8b9d]">
              <span>Workspace</span>
              <span className="text-[#5c5969]">/</span>
              <span className="text-[#c9c6d2]">Overview</span>
            </div>
            <h1 className="mt-[9px] text-[25px] font-semibold leading-[32px] tracking-[-0.7px] text-[#f5f4f8]">
              Welcome back, {sessionStatus === "authenticated" ? sessionUser?.fullName.split(/\\s+/)[0] : "…"}
            </h1>
            <p className="mt-[3px] text-[11px] leading-[17px] text-[#9693a5]">
              Monitor service health and coordinate incident response.
            </p>
          </div>

          <div className="flex items-center gap-1.5 pb-[1px]">
            <span className="inline-flex h-[30px] items-center gap-[7px] rounded-full border border-[var(--sd-border)] bg-[#1b1a23] px-[11px] text-[10px] text-[#aaa7b8]">
              <span
                className={`size-[7px] rounded-full ${
                  sessionStatus === "authenticated"
                    ? "bg-[#43d6a0]"
                    : sessionStatus === "unavailable"
                      ? "bg-[#e56c80]"
                      : "bg-[#a99bd9]"
                }`}
              />
              {sessionLabel}
            </span>
            <button
              type="button"
              onClick={() => void loadSession()}
              disabled={refreshing || sessionStatus === "checking"}
              aria-label="Refresh session"
              className="flex size-[32px] items-center justify-center rounded-full border border-[var(--sd-border)] bg-[#1b1a23] text-[#aaa7b8] transition-colors hover:text-white disabled:cursor-wait disabled:opacity-50"
            >
              <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
            </button>
          </div>
        </section>

        {refreshError || sessionStatus === "unavailable" ? (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#873748]/60 bg-[#451d2a]/35 p-3.5">
            <AlertCircle size={16} className="mt-0.5 shrink-0 text-[#ed7589]" />
            <div>
              <p className="text-xs font-medium text-[#ffdce2]">Session verification unavailable</p>
              <p className="mt-1 text-[10px] leading-4 text-[#d7a4af]">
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
                <span className="text-[10px] text-[#b8b5c5]">Authentication</span>
                <span className="text-[10px] text-[var(--sd-muted)]">
                  {sessionStatus === "authenticated" ? "Verified" : sessionStatus === "unavailable" ? "Unavailable" : "Checking"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[10px] text-[#b8b5c5]">MongoDB user profile</span>
                <span className="text-[10px] text-[var(--sd-muted)]">
                  {sessionStatus === "authenticated" ? "Verified" : sessionStatus === "unavailable" ? "Unavailable" : "Checking"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[10px] text-[#b8b5c5]">Real-time event stream</span>
                <span className="text-[10px] text-[var(--sd-subtle)]">Not connected</span>
              </div>
              <p className="rounded-[10px] border border-[var(--sd-border)] bg-[#22212b] px-3 py-[10px] text-[10px] leading-[16px] text-[var(--sd-muted)]">
                Firebase identity and the MongoDB user profile are checked through the shared application session. Service, incident and monitoring metrics will appear when their data endpoints are connected.
              </p>
            </div>
          </article>
        </section>

        <footer className="mt-[22px] flex flex-col justify-between gap-2 border-t border-[var(--sd-border)] pt-[14px] text-[9px] text-[#777486] sm:flex-row">
          <span>SignalDesk · Application monitoring and incident management</span>
          <span>Workspace overview</span>
        </footer>
      </div>

      <style jsx>{`
        .signaldesk-dashboard .sd-panel {
          background: var(--sd-panel);
          border-color: var(--sd-border);
        }
      `}</style>
    </main>
  );
}
