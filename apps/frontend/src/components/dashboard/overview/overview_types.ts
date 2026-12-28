export interface OverviewIncident {
  _id: string;
  endpointId: string;
  endpoint: { name: string; url: string; method: string };
  detail: { message: string; error: string | null; responseTimeMs: number | null };
  status: number | null;
  startedAt: string;
  resolvedAt: string | null;
  resolveDurationMs: number | null;
  resolved: boolean;
  statusLabel: "DOWN" | "UP";
}

export interface OverviewEndpoint {
  _id: string;
  name: string;
  url: string;
  method: string;
  enabled: boolean;
  currentStatus?: "healthy" | "degraded" | "down" | "unknown";
  lastStatusCode?: number | null;
  lastResponseTimeMs?: number | null;
  lastError?: string | null;
  lastCheckedAt?: string | null;
}
