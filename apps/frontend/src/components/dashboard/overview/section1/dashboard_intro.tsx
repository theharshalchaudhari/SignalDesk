
"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  CircleAlert,
} from "lucide-react";
import { useAuthSession } from "@/components/auth/AuthProvider";
import error from "next/dist/api/error";
import { useCallback, useEffect, useState } from "react";
import { Project } from "next/dist/build/swc/types";

const usage = [
  { label: "On-call shifts", value: 20, color: "bg-primary" },
  { label: "Status pages", value: 25, color: "bg-foreground" },
  { label: "Alerts used", value: 40, color: "bg-muted-foreground" },
  { label: "Reports", value: 15, color: "bg-muted-foreground/50" },
];

const highlights = [
  {
    value: "38",
    label: "Critical issues",
    change: "+12%",
    positive: true,
  },
  {
    value: "26",
    label: "Days spent",
    change: "+24%",
    positive: true,
  },
  {
    value: "103",
    label: "Overnight work",
    change: "-64%",
    positive: false,
  },
];

export default function DashboardIntro({ projectId }: { projectId: string }) {
  const { sessionUser } = useAuthSession();
  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState<string | null>(null);


  const firstName =
    sessionUser?.fullName?.trim().split(/\s+/)[0] || "there";

  const loadProject = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}`,
        { cache: "no-store" },
      );
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || payload.error || "Unable to load project.");
      }
      setProject(payload.project);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load project.");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    void loadProject();
  }, [loadProject]);

  return (
    <section className="mt-1 grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-end">
      <div>
        <h1 className="text-3xl font-normal leading-tight tracking-tight text-foreground sm:text-4xl">
          Welcome in,{" "}
          <span className="font-medium text-primary">{firstName}</span>
        </h1>

        {loading ? (
          <div className="mt-5 space-y-4">
            <div className="h-8 w-64 animate-pulse rounded-lg bg-muted" />
            <div className="h-36 animate-pulse rounded-xl bg-muted" />
          </div>
        ) : error && !project ? (
          <div className="mt-5 rounded-xl border border-border bg-card p-6">
            <p className="text-sm text-destructive">{error}</p>
            <button
              type="button"
              onClick={() => void loadProject()}
              className="mt-3 text-sm text-primary"
            >
              Try again
            </button>
          </div>
        ) : project ? (
          <>
            <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                  {project.name}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  {project.description || "Application monitoring project"}
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
                <ShieldCheck className="size-4 text-emerald-500" />
                Project API key: {project.apiKeyPrefix}...
              </div>
            </div>

        {error && (
              <p role="alert" className="mt-4 text-sm text-destructive">
                {error}
              </p>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-2">
          {usage.map((item) => (
            <div key={item.label}>
              <div className="mb-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>{item.label}</span>
                <span>{item.value}%</span>
              </div>

              <div
                className="h-8 overflow-hidden rounded-full bg-muted"
                role="meter"
                aria-label={item.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={item.value}
              >
                <div
                  className={`h-full rounded-full ${item.color}`}
                  style={{ width: `${item.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-5 lg:pl-2">
        {highlights.map((item, index) => {
          const TrendIcon = item.positive ? ArrowUpRight : ArrowDownRight;

          return (
            <div key={item.label} className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={`flex size-5 shrink-0 items-center justify-center rounded-full ${
                    item.positive
                      ? "bg-primary text-primary-foreground"
                      : "bg-destructive text-destructive-foreground"
                  }`}
                >
                  {index === 0 ? (
                    <CircleAlert size={12} />
                  ) : (
                    <TrendIcon size={12} strokeWidth={2.5} />
                  )}
                </span>

                <span className="text-xs font-medium text-foreground">
                  {item.change}
                </span>
              </div>

              <p className="mt-1 text-3xl font-light leading-none tracking-tight text-foreground sm:text-4xl">
                {item.value}
              </p>

              <p className="mt-1 text-xs leading-4 text-muted-foreground">
                {item.label}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
