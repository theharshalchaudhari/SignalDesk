"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  Activity,
  ArrowLeft,
  Bell,
  Gauge,
  Plus,
  Search,
  Server,
  Shield,
  Users,
  Waypoints,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAuthSession } from "@/components/auth/AuthProvider";
import { ThemeToggle } from "../layout/ThemeToggle";

export type DashboardTab =
  | "overview"
  | "endpoints"
  | "incidents"
  | "metrics"
  | "history"
  | "teams";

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
  { label: "Metrics", value: "metrics", icon: Activity },
  { label: "History", value: "history", icon: Server },
  { label: "Teams", value: "teams", icon: Users },
];

export default function DashboardHeader({
  activeTab,
  onTabChange,
  showProjectNavigation = false,
  projectName,
  onCreateProject,
}: DashboardHeaderProps) {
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
              <Link
                href="/dashboard"
                aria-label="Back to dashboard"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-muted p-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft className="size-4" />
              </Link>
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

          {!showProjectNavigation && onCreateProject && (
            <button
              type="button"
              onClick={onCreateProject}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <Plus className="size-4" />
              New project
            </button>
          )}
        </div>

        {showProjectNavigation && (
          <nav
            aria-label="Project sections"
            role="tablist"
            className="flex items-center gap-1 rounded-full border border-border bg-card/70 p-1"
          >
            {navigation.map(({ label, value, icon: Icon }) => {
              const active = activeTab === value;

              return (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTabChange(value)}
                  className={`inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  <Icon className="size-4 shrink-0" strokeWidth={1.8} />
                  {label}
                </button>
              );
            })}
          </nav>
        )}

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
