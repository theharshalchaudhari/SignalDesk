"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  Command,
  Database,
  Gauge,
  GitBranch,
  Layers3,
  RefreshCw,
  Server,
  ShieldAlert,
  Wifi,
  XCircle,
} from "lucide-react";
import { readSessionUser, type signaldeskSessionUser } from "@/lib/auth/session";

type SessionState = "loading" | "ready" | "error";

const navigation = [
  { label: "Overview", href: "#overview", icon: Gauge },
  { label: "Services", href: "#services", icon: Server },
  { label: "Incidents", href: "#incidents", icon: ShieldAlert },
  { label: "Activity", href: "#activity", icon: Activity },
];

function MetricCard({
  label,
  description,
  icon: Icon,
  tone,
}: {
  label: string;
  description: string;
  icon: typeof Server;
  tone: "blue" | "red" | "green" | "purple";
}) {
  const tones = {
    blue: "bg-[#5367f5]/12 text-[#8290ff]",
    red: "bg-[#c1253d]/15 text-[#f06b80]",
    green: "bg-[#35c98a]/12 text-[#54dca4]",
    purple: "bg-[#a79bd8]/12 text-[#b9b0e6]",
  };

  return (
    <article className="rounded-2xl border border-[#30303e] bg-[#191922] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-[#a6a4b8]">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-white">—</p>
        </div>
        <span className={`rounded-xl p-2.5 ${tones[tone]}`}>
          <Icon size={19} strokeWidth={1.8} />
        </span>
      </div>
      <p className="mt-3 text-xs leading-5 text-[#858397]">{description}</p>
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
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 className="text-sm font-semibold text-white">{title}</h2>
        <p className="mt-1 text-xs text-[#858397]">{description}</p>
      </div>
      {action ? (
        <span className="shrink-0 rounded-full border border-[#383747] px-2.5 py-1 text-[11px] text-[#aaa7bd]">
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
}: {
  icon: typeof Database;
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center px-5 py-8 text-center">
      <span className="rounded-2xl border border-[#3a3949] bg-[#22212c] p-3 text-[#9e9bb4]">
        <Icon size={21} strokeWidth={1.7} />
      </span>
      <h3 className="mt-4 text-sm font-medium text-[#e5e3ed]">{title}</h3>
      <p className="mt-1.5 max-w-xs text-xs leading-5 text-[#858397]">
        {description}
      </p>
    </div>
  );
}

export default function DashboardOverview() {
  const [user, setUser] = useState<signaldeskSessionUser | null>(null);
  const [sessionState, setSessionState] = useState<SessionState>("loading");
  const [sessionError, setSessionError] = useState<string | null>(null);

  const loadSession = useCallback(async () => {
    setSessionState("loading");
    setSessionError(null);

    try {
      const response = await fetch("/api/auth/session", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });

      if (response.status === 401) {
        window.location.replace("/login?next=%2Fdashboard");
        return;
      }

      if (!response.ok) {
        throw new Error("Your authenticated session could not be verified.");
      }

      const payload: unknown = await response.json();
      const currentUser = readSessionUser(payload);

      if (!currentUser) {
        throw new Error("The session returned an invalid user profile.");
      }

      setUser(currentUser);
      setSessionState("ready");
    } catch (error) {
      setSessionError(
        error instanceof Error
          ? error.message
          : "Unable to load your authenticated session.",
      );
      setSessionState("error");
    }
  }, []);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  const firstName = user?.fullName.trim().split(/\s+/)[0] || "there";
  const initials =
    user?.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "SD";

  return (
    <>
      <style>{`
        body:has(.signaldesk-dashboard) nav[aria-label="Main navigation"],
        body:has(.signaldesk-dashboard) footer {
          display: none !important;
        }
        body:has(.signaldesk-dashboard) {
          background: #111117;
        }
      `}</style>

      <main
        className="signaldesk-dashboard min-h-dvh bg-[#111117] pb-10 text-white"
        id="overview"
      >
        <header className="sticky top-0 z-40 border-b border-[#302f3c] bg-[#14141c]/95 backdrop-blur-xl">
          <div className="mx-auto flex h-[72px] max-w-[1500px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <Link href="/" aria-label="SignalDesk home" className="flex shrink-0 items-center">
              <Image
                src="/Logo.svg"
                alt="SignalDesk"
                width={909}
                height={226}
                priority
                className="h-9 w-auto object-contain"
              />
            </Link>

            <nav className="hidden items-center gap-1 rounded-full border border-[#353442] bg-[#1d1c26] p-1 md:flex">
              {navigation.map(({ label, href, icon: Icon }, index) => (
                <a
                  key={label}
                  href={href}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs transition-colors ${
                    index === 0
                      ? "bg-[#393746] text-white"
                      : "text-[#aaa7bb] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={14} />
                  {label}
                </a>
              ))}
            </nav>

            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <span className="hidden text-xs text-[#8e8b9f] lg:inline">
                Workspace
              </span>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#4b4960] bg-[#292735] text-xs font-semibold text-[#e7e3f5]">
                {sessionState === "ready" ? initials : "…"}
              </span>
              <div className="hidden min-w-0 sm:block">
                <p className="max-w-36 truncate text-xs font-medium text-white">
                  {sessionState === "ready" ? user?.fullName : "Checking session"}
                </p>
                <p className="max-w-36 truncate text-[11px] text-[#8e8b9f]">
                  {sessionState === "ready" ? user?.email : "Authentication"}
                </p>
              </div>
              <ChevronDown size={15} className="hidden text-[#8e8b9f] sm:block" />
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] px-4 pt-8 sm:px-6 lg:px-8">
          <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#928fa5]">
                <span>Workspace</span>
                <span className="text-[#555366]">/</span>
                <span className="text-[#d1cede]">Overview</span>
              </div>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Welcome back, {sessionState === "ready" ? firstName : "…"}
              </h1>
              <p className="mt-2 text-sm text-[#9693a8]">
                Monitor service health and coordinate incident response.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#3a3947] bg-[#1b1a23] px-3 py-2 text-xs text-[#aaa7ba]">
                <span
                  className={`h-2 w-2 rounded-full ${
                    sessionState === "ready"
                      ? "bg-[#42d99a]"
                      : sessionState === "error"
                        ? "bg-[#e45b75]"
                        : "bg-[#a79bd8]"
                  }`}
                />
                {sessionState === "ready"
                  ? "Authenticated"
                  : sessionState === "error"
                    ? "Session unavailable"
                    : "Verifying session"}
              </span>
              <button
                type="button"
                onClick={() => void loadSession()}
                disabled={sessionState === "loading"}
                aria-label="Refresh authenticated session"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#3a3947] bg-[#1b1a23] text-[#aaa7ba] transition hover:border-[#625f79] hover:text-white disabled:cursor-wait disabled:opacity-50"
              >
                <RefreshCw
                  size={15}
                  className={sessionState === "loading" ? "animate-spin" : ""}
                />
              </button>
            </div>
          </section>

          {sessionState === "error" ? (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#8f3548]/50 bg-[#451d2a]/30 p-4">
              <AlertCircle className="mt-0.5 shrink-0 text-[#ed7589]" size={18} />
              <div>
                <p className="text-sm font-medium text-[#ffdce2]">
                  Authentication could not be verified
                </p>
                <p className="mt-1 text-xs text-[#d7a4af]">{sessionError}</p>
              </div>
            </div>
          ) : null}

          <section className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Monitored services"
              description="Service inventory from your workspace"
              icon={Server}
              tone="blue"
            />
            <MetricCard
              label="Open incidents"
              description="Incidents requiring investigation"
              icon={ShieldAlert}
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

          <section className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.85fr)]">
            <article className="rounded-2xl border border-[#343341] bg-[#1a1922] p-5">
              <PanelHeader
                title="Service health"
                description="Current state of registered application services"
                action="Live inventory"
              />
              <EmptyState
                icon={Server}
                title="Service data is not connected yet"
                description="Registered services and their latest health checks will appear here when the services API is available."
              />
            </article>

            <article className="rounded-2xl border border-[#343341] bg-[#1a1922] p-5">
              <PanelHeader
                title="Incident status"
                description="Open incidents grouped by lifecycle state"
              />
              <EmptyState
                icon={ShieldAlert}
                title="No incident feed available"
                description="Incident counts and status distribution will appear after the incident data endpoint is connected."
              />
            </article>
          </section>

          <section className="mt-5 grid gap-5 xl:grid-cols-2">
            <article
              id="services"
              className="scroll-mt-24 rounded-2xl border border-[#343341] bg-[#1a1922] p-5"
            >
              <PanelHeader
                title="Registered services"
                description="Services configured for automated monitoring"
              />
              <EmptyState
                icon={Layers3}
                title="Service inventory is empty"
                description="This view will list service name, environment, endpoint, current state and latest check time from MongoDB."
              />
            </article>

            <article
              id="incidents"
              className="scroll-mt-24 rounded-2xl border border-[#343341] bg-[#1a1922] p-5"
            >
              <PanelHeader
                title="Active incidents"
                description="Incidents currently moving through response"
                action="Incident queue"
              />
              <EmptyState
                icon={Clock3}
                title="Incident records are not connected"
                description="Open, acknowledged, investigating and mitigating incidents will be listed here from the incident store."
              />
            </article>
          </section>

          <section
            id="activity"
            className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)]"
          >
            <article className="rounded-2xl border border-[#343341] bg-[#1a1922] p-5">
              <PanelHeader
                title="Monitoring history"
                description="Historical health-check outcomes and response times"
                action="History"
              />
              <EmptyState
                icon={Activity}
                title="Monitoring history will appear here"
                description="Charts will be populated from persisted monitoring checks. No sample series or fabricated uptime values are shown."
              />
            </article>

            <article className="rounded-2xl border border-[#343341] bg-[#1a1922] p-5">
              <PanelHeader
                title="Workspace connection"
                description="Current application connectivity"
              />
              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-xs text-[#b8b5c7]">
                    <CheckCircle2 size={15} className="text-[#48d79a]" />
                    Authentication
                  </span>
                  <span className="text-xs text-[#8f8ca1]">
                    {sessionState === "ready"
                      ? "Verified"
                      : sessionState === "error"
                        ? "Unavailable"
                        : "Checking"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-xs text-[#b8b5c7]">
                    <Database size={15} className="text-[#a99fe0]" />
                    MongoDB operational data
                  </span>
                  <span className="text-xs text-[#8f8ca1]">API pending</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-xs text-[#b8b5c7]">
                    <Wifi size={15} className="text-[#a99fe0]" />
                    Real-time event stream
                  </span>
                  <span className="text-xs text-[#8f8ca1]">API pending</span>
                </div>
                <div className="mt-2 rounded-xl border border-[#3a3948] bg-[#22212b] p-3">
                  <p className="text-xs leading-5 text-[#aaa7ba]">
                    The dashboard shell is connected to the authenticated session.
                    Service, incident and monitoring metrics remain intentionally
                    unavailable until their MongoDB-backed API routes are implemented.
                  </p>
                </div>
              </div>
            </article>
          </section>

          <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-[#302f3c] pt-5 text-[11px] text-[#777588] sm:flex-row">
            <span>SignalDesk · Application monitoring and incident management</span>
            <span>Workspace overview</span>
          </footer>
        </div>
      </main>
    </>
  );
}
