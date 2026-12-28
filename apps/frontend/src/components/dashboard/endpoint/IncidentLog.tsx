"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Clock3, RefreshCw } from "lucide-react";

type Incident = {
  _id: string;
  endpointId: string;
  endpoint: {
    name: string;
    url: string;
    method: string;
  };
  detail: {
    message: string;
    error: string | null;
    responseTimeMs: number | null;
  };
  status: number | null;
  startedAt: string;
  resolvedAt: string | null;
  resolveDurationMs: number | null;
  resolved: boolean;
};

function formatDuration(milliseconds: number | null): string {
  if (milliseconds === null) return "Ongoing";
  const seconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (hours > 0) return `${hours}h ${minutes}m ${remainingSeconds}s`;
  if (minutes > 0) return `${minutes}m ${remainingSeconds}s`;
  return `${remainingSeconds}s`;
}

export default function IncidentLog({ projectId, mode = "all" }: { projectId: string; mode?: "all" | "active" | "history" }) {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadIncidents = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/incidents`,
        { cache: "no-store" },
      );
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || payload.error || "Unable to load incidents.");
      }
      setIncidents(payload.incidents ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load incidents.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    void loadIncidents();
    const timer = window.setInterval(() => void loadIncidents(true), 15_000);
    return () => window.clearInterval(timer);
  }, [loadIncidents]);

  const visibleIncidents = incidents.filter((incident) => mode === "active" ? !incident.resolved : mode === "history" ? incident.resolved : true);
  const heading = mode === "active" ? "Active incidents" : mode === "history" ? "Resolved incident history" : "Incident history";

  return (
    <section className="rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">{heading}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{mode === "active" ? "Endpoint outages that have not recovered yet." : mode === "history" ? "Endpoint outages that have recovered." : "Recorded endpoint outages and recovery times."}</p>
        </div>
        <button
          type="button"
          onClick={() => void loadIncidents()}
          disabled={loading}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-sm text-foreground hover:bg-accent disabled:opacity-60"
        >
          <RefreshCw className="size-3.5" />
          Refresh
        </button>
      </div>

      {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}

      {loading ? (
        <div className="mt-4 space-y-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="h-20 animate-pulse rounded-lg bg-muted/50" />
          ))}
        </div>
      ) : visibleIncidents.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-border px-4 py-10 text-center">
          <CheckCircle2 className="mx-auto size-6 text-emerald-500" />
          <p className="mt-2 text-sm font-medium text-foreground">{mode === "active" ? "No active incidents" : mode === "history" ? "No recovered incidents yet" : "No incidents recorded"}</p>
          <p className="mt-1 text-xs text-muted-foreground">Recorded endpoint events will appear here automatically.</p>
        </div>
      ) : (
        <div className="mt-4 divide-y divide-border rounded-lg border border-border">
          {visibleIncidents.map((incident) => (
            <article key={incident._id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  {incident.resolved ? (
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                  ) : (
                    <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
                  )}
                  <div className="min-w-0">
                    <h3 className="text-sm font-medium text-foreground">{incident.endpoint.name}</h3>
                    <p className="mt-1 break-all text-xs text-muted-foreground">{incident.endpoint.method} · {incident.endpoint.url}</p>
                    <p className="mt-2 text-sm text-foreground">{incident.detail.message}</p>
                  </div>
                </div>
                <span className={incident.resolved ? "rounded-md bg-emerald-500/10 px-2 py-1 text-xs text-emerald-600" : "rounded-md bg-destructive/10 px-2 py-1 text-xs text-destructive"}>
                  {incident.resolved ? "Resolved" : "Unresolved"}
                </span>
              </div>
              <div className="mt-4 grid gap-3 text-xs text-muted-foreground sm:grid-cols-2 lg:grid-cols-4">
                <div><p className="font-medium text-foreground">HTTP status</p><p className="mt-1">{incident.status ?? "No response"}</p></div>
                <div><p className="font-medium text-foreground">Started</p><p className="mt-1">{new Date(incident.startedAt).toLocaleString()}</p></div>
                <div><p className="font-medium text-foreground">Recovered</p><p className="mt-1">{incident.resolvedAt ? new Date(incident.resolvedAt).toLocaleString() : "Not recovered"}</p></div>
                <div><p className="inline-flex items-center gap-1 font-medium text-foreground"><Clock3 className="size-3.5" /> Downtime</p><p className="mt-1">{formatDuration(incident.resolveDurationMs)}</p></div>
              </div>
              {incident.detail.error && <p className="mt-3 break-words text-xs text-muted-foreground">{incident.detail.error}</p>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
