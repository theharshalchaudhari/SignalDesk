"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock3, Plus, Server, ShieldCheck } from "lucide-react";
import DashboardHeader, { type DashboardTab } from "./dashboard_header";
import DashboardTabs from "./dashboard_tabs";

type Endpoint = {
  _id: string;
  name: string;
  url: string;
  method: string;
  intervalMs: number;
  timeoutMs: number;
  expectedStatusCodes: number[];
  enabled: boolean;
  createdAt: string;
};

type Project = {
  _id: string;
  name: string;
  description?: string | null;
  apiKeyPrefix: string;
  endpoints: Endpoint[];
  createdAt: string;
};

export default function ProjectDashboard({ projectId }: { projectId: string }) {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [endpointName, setEndpointName] = useState("");
  const [endpointUrl, setEndpointUrl] = useState("");
  const [intervalMs, setIntervalMs] = useState("60000");
  const [timeoutMs, setTimeoutMs] = useState("10000");
  const [adding, setAdding] = useState(false);

  const loadProject = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(projectId)}`, { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || payload.error || "Unable to load project.");
      setProject(payload.project);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load project.");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => { void loadProject(); }, [loadProject]);

  async function addEndpoint(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (adding) return;
    setAdding(true);
    setError(null);
    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(projectId)}/endpoints`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: endpointName.trim(),
          url: endpointUrl.trim(),
          intervalMs: Number(intervalMs),
          timeoutMs: Number(timeoutMs),
          method: "GET",
          expectedStatusCodes: [200],
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || payload.error || "Unable to add endpoint.");
      setProject((current) => current ? { ...current, endpoints: payload.endpoints ?? [] } : current);
      setEndpointName("");
      setEndpointUrl("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to add endpoint.");
    } finally {
      setAdding(false);
    }
  }

  return (
    <main className="min-h-dvh text-foreground">
      <DashboardHeader activeTab={activeTab} onTabChange={setActiveTab} />
      <div className="mx-auto w-full max-w-[1600px] px-4 pb-10 pt-5 sm:px-6 lg:px-8">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft className="size-4" /> All projects</Link>

        {loading ? (
          <div className="mt-5 space-y-4"><div className="h-8 w-64 animate-pulse rounded-lg bg-muted" /><div className="h-36 animate-pulse rounded-xl bg-muted" /></div>
        ) : error && !project ? (
          <div className="mt-5 rounded-xl border border-border bg-card p-6"><p className="text-sm text-destructive">{error}</p><button type="button" onClick={() => void loadProject()} className="mt-3 text-sm text-primary">Try again</button></div>
        ) : project ? (
          <>
            <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
              <div><h1 className="text-2xl font-semibold tracking-tight text-foreground">{project.name}</h1><p className="mt-1 text-sm text-muted-foreground">{project.description || "Application monitoring project"}</p></div>
              <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 text-emerald-500" /> Project API key: {project.apiKeyPrefix}...</div>
            </div>

            <section className="mt-5 rounded-xl border border-border bg-card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-base font-semibold text-foreground">Monitored endpoints</h2><p className="mt-1 text-sm text-muted-foreground">Configure the health-check URLs for this project.</p></div><span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">{project.endpoints.length} configured</span></div>
              {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
              {project.endpoints.length ? <div className="mt-4 divide-y divide-border rounded-lg border border-border">{project.endpoints.map((endpoint) => <div key={endpoint._id} className="flex flex-wrap items-center justify-between gap-3 p-3"><div className="min-w-0"><p className="truncate text-sm font-medium text-foreground">{endpoint.name}</p><p className="mt-1 truncate text-xs text-muted-foreground">{endpoint.method} · {endpoint.url}</p></div><div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground"><span className="inline-flex items-center gap-1"><Clock3 className="size-3.5" /> {endpoint.intervalMs / 1000}s</span><span>{endpoint.enabled ? "Enabled" : "Disabled"}</span></div></div>)}</div> : <div className="mt-4 rounded-lg border border-dashed border-border px-4 py-7 text-center"><Server className="mx-auto size-6 text-muted-foreground" /><p className="mt-2 text-sm font-medium text-foreground">No endpoints configured</p><p className="mt-1 text-xs text-muted-foreground">Add a public health endpoint to start setting up monitoring.</p></div>}

              <form onSubmit={addEndpoint} className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-[1fr_2fr_0.7fr_0.7fr_auto]">
                <input value={endpointName} onChange={(event) => setEndpointName(event.target.value)} minLength={2} maxLength={80} required placeholder="Endpoint name" className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary" />
                <input value={endpointUrl} onChange={(event) => setEndpointUrl(event.target.value)} type="url" required placeholder="https://api.example.com/health" className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary" />
                <select value={intervalMs} onChange={(event) => setIntervalMs(event.target.value)} className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"><option value="15000">15 seconds</option><option value="30000">30 seconds</option><option value="60000">1 minute</option><option value="300000">5 minutes</option><option value="900000">15 minutes</option></select>
                <select value={timeoutMs} onChange={(event) => setTimeoutMs(event.target.value)} className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"><option value="5000">5s timeout</option><option value="10000">10s timeout</option><option value="15000">15s timeout</option><option value="30000">30s timeout</option></select>
                <button type="submit" disabled={adding} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60"><Plus className="size-4" />{adding ? "Adding..." : "Add endpoint"}</button>
              </form>
            </section>

            <div className="mt-6"><DashboardTabs activeTab={activeTab} /></div>
          </>
        ) : null}
      </div>
    </main>
  );
}
