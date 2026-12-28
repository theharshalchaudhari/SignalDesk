"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  Bell,
  Gauge,
  History,
  Plus,
  Search,
  Settings2,
  Shield,
  Waypoints,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAuthSession } from "@/components/auth/AuthProvider";
import { ThemeToggle } from "../layout/ThemeToggle";

export type DashboardTab =
  | "overview"
  | "endpoints"
  | "incidents"
  | "history"
  | "settings";

interface DashboardHeaderProps {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  showProjectNavigation?: boolean;
  projectName?: string;
  onCreateProject?: () => void;
}

const navigation: {
  label: string;
  value: DashboardTab;
  icon: LucideIcon;
}[] = [
  { label: "Overview", value: "overview", icon: Gauge },
  { label: "Endpoints", value: "endpoints", icon: Waypoints },
  { label: "Incidents", value: "incidents", icon: Shield },
  { label: "History", value: "history", icon: History },
  { label: "Settings", value: "settings", icon: Settings2 },
];

export default function DashboardHeader({
  activeTab,
  onTabChange,
  showProjectNavigation = false,
  projectName,
  onCreateProject,
}: DashboardHeaderProps) {
  const router = useRouter();
  const { sessionUser } = useAuthSession();
  const [profileImageError, setProfileImageError] = useState(false);
  const firstName = sessionUser?.fullName?.trim().split(/\s+/)[0] || "there";
  const initials =
    sessionUser?.fullName
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "U";
  const showProfileImage =
    Boolean(sessionUser?.profileImage) && !profileImageError;

  return (
    <header className="sticky top-0 z-30 h-20 bg-background">
      <div className="flex h-full w-full items-center gap-3 px-4 sm:px-6 lg:px-8">
        <div className="min-w-0 flex-1">
          {showProjectNavigation ? (
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Back to dashboard"
                onClick={() => {
                  if (window.history.state?.idx > 0) {
                    router.back();
                  } else {
                    router.replace("/dashboard");
                  }
                }}
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-muted p-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft className="size-4" />
              </button>
              <h1 className="truncate text-3xl font-normal leading-tight tracking-tight text-foreground sm:text-4xl">
                Project : <span className="text-primary">{projectName || "Project"}</span>
              </h1>
            </div>
          ) : (
            <h1 className="text-3xl font-normal leading-tight tracking-tight text-foreground sm:text-4xl">
              Welcome in,{" "}
              <span className="font-medium text-primary">{firstName}</span>
            </h1>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label="Search"
            title="Search"
            className="flex size-12 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Search className="size-5" strokeWidth={1.7} />
          </button>

          <div className={`relative flex h-12 shrink-0 items-center overflow-hidden transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${showProjectNavigation ? "w-[280px] sm:w-[600px] lg:w-[660px]" : "w-[142px]"}`}>
            <button
              type="button"
              onClick={onCreateProject}
              tabIndex={showProjectNavigation ? -1 : 0}
              aria-hidden={showProjectNavigation}
              className={`absolute right-0 inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-[opacity,transform] duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transition-none ${
                showProjectNavigation
                  ? "pointer-events-none -translate-x-3 scale-95 opacity-0"
                  : "translate-x-0 scale-100 opacity-100"
              }`}
            >
              <Plus className="size-4" />
              New project
            </button>

            <nav
              aria-label="Project sections"
              role="tablist"
              aria-hidden={!showProjectNavigation}
              className={`flex h-12 w-full items-center justify-between gap-0.5 overflow-visible whitespace-nowrap rounded-full border border-border bg-card/70 p-1 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                showProjectNavigation
                  ? "translate-x-0 opacity-100"
                  : "pointer-events-none translate-x-8 border-transparent opacity-0"
              }`}
            >
              {navigation.map(({ label, value, icon: Icon }, index) => {
                const active = activeTab === value;

                return (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    tabIndex={showProjectNavigation ? 0 : -1}
                    aria-selected={active}
                    aria-label={label}
                    onClick={() => onTabChange(value)}
                    className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-2.5 text-sm font-medium transition-[background-color,color,transform,opacity] duration-500 ease-out motion-reduce:transition-none sm:px-3 lg:px-3.5 ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    } ${showProjectNavigation ? "translate-x-0 opacity-100" : "-translate-x-3 opacity-0"}`}
                    style={{ transitionDelay: showProjectNavigation ? `${index * 45}ms` : "0ms" }}
                  >
                    <Icon className="size-4 shrink-0" strokeWidth={1.8} />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label="Notifications"
            title="Notifications"
            className="relative flex size-12 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Bell className="size-5" strokeWidth={1.7} />
          </button>

          <ThemeToggle />

          <div
            role="img"
            aria-label={`Profile: ${sessionUser?.fullName || "User"}`}
            className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-sm font-semibold text-foreground"
          >
            {showProfileImage ? (
              <Image
                src={sessionUser!.profileImage!}
                alt=""
                width={40}
                height={40}
                unoptimized
                onError={() => setProfileImageError(true)}
                className="size-full object-cover"
              />
            ) : (
              initials
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
