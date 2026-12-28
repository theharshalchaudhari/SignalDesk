"use client";

import { useState } from "react";
import { Clock3, Plus, Server } from "lucide-react";

export type MonitoredEndpoint = {
  _id: string;
  name: string;
  url: string;
  method: string;
  intervalMs: number;
  timeoutMs: number;
  expectedStatusCodes: number[];
  enabled: boolean;
  currentStatus?: "healthy" | "degraded" | "down" | "unknown";
  lastStatusCode?: number | null;
  lastResponseTimeMs?: number | null;
  lastError?: string | null;
  lastCheckedAt?: string | null;
  createdAt: string;
};

interface EndpointManagerProps {
  projectId: string;
  endpoints: MonitoredEndpoint[];
  onEndpointsChange: (endpoints: MonitoredEndpoint[]) => void;
}

export default function EndpointManager({
  projectId,
  endpoints,
  onEndpointsChange,
}: EndpointManagerProps) {
  const [endpointName, setEndpointName] = useState("");
  const [endpointUrl, setEndpointUrl] = useState("");
  const [intervalMs, setIntervalMs] = useState("60000");
  const [timeoutMs, setTimeoutMs] = useState("10000");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function addEndpoint(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (adding) return;

    setAdding(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/endpoints`,
        {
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
        },
      );

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || payload.error || "Unable to add endpoint.");
      }

      onEndpointsChange(payload.endpoints ?? []);
      setEndpointName("");
      setEndpointUrl("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to add endpoint.");
    } finally {
      setAdding(false);
    }
  }

  return (
    <section className="rounded-xl border border-border bg-card p-4 sm:p-5">



      <form
        onSubmit={addEndpoint}
        className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-[1fr_2fr_0.7fr_0.7fr_auto]"
      >
        <input
          value={endpointName}
          onChange={(event) => setEndpointName(event.target.value)}
          minLength={2}
          maxLength={80}
          required
          placeholder="Endpoint name"
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
        />
        <input
          value={endpointUrl}
          onChange={(event) => setEndpointUrl(event.target.value)}
          type="url"
          required
          placeholder="https://api.example.com/health"
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
        />
        <select
          value={intervalMs}
          onChange={(event) => setIntervalMs(event.target.value)}
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
        >
          <option value="15000">15 seconds</option>
          <option value="30000">30 seconds</option>
          <option value="60000">1 minute</option>
          <option value="300000">5 minutes</option>
          <option value="900000">15 minutes</option>
        </select>
        <select
          value={timeoutMs}
          onChange={(event) => setTimeoutMs(event.target.value)}
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
        >
          <option value="5000">5s timeout</option>
          <option value="10000">10s timeout</option>
          <option value="15000">15s timeout</option>
          <option value="30000">30s timeout</option>
        </select>
        <button
          type="submit"
          disabled={adding}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          <Plus className="size-4" />
          {adding ? "Adding..." : "Add endpoint"}
        </button>
      </form>

            {endpoints.length > 0 ? (
        <div className="mt-4 divide-y divide-border rounded-lg border border-border">
          {endpoints.map((endpoint) => (
            <div
              key={endpoint._id}
              className="flex flex-wrap items-center justify-between gap-3 p-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">{endpoint.name}</p>
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {endpoint.method} · {endpoint.url}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Clock3 className="size-3.5" />
                  {endpoint.intervalMs / 1000}s
                </span>
                <span>{endpoint.currentStatus === "healthy" ? "Up" : endpoint.currentStatus === "down" || endpoint.currentStatus === "degraded" ? "Down" : "Awaiting check"}</span>
                {endpoint.lastStatusCode !== null && endpoint.lastStatusCode !== undefined && <span>HTTP {endpoint.lastStatusCode}</span>}
                {endpoint.lastCheckedAt && <span>Checked {new Date(endpoint.lastCheckedAt).toLocaleTimeString()}</span>}
                <span>{endpoint.enabled ? "Enabled" : "Disabled"}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-dashed border-border px-4 py-8 text-center">
          <Server className="mx-auto size-6 text-muted-foreground" />
          <p className="mt-2 text-sm font-medium text-foreground">No endpoints configured</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Add a public health endpoint to start setting up monitoring.
          </p>
        </div>
      )}
    </section>
  );
}
