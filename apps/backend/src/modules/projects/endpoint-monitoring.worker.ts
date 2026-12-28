import { ProjectModel } from "./projects.model.js";
import { recordEndpointCheck } from "./endpoint-monitoring.service.js";

const WORKER_INTERVAL_MS = 5_000;
const inFlight = new Set<string>();
let workerTimer: NodeJS.Timeout | null = null;
let running = false;

async function checkEndpoint(
  projectId: string,
  endpoint: {
    _id: { toString(): string };
    name: string;
    url: string;
    method: "GET" | "POST" | "PUT" | "PATCH" | "HEAD";
    timeoutMs: number;
    expectedStatusCodes: number[];
  },
): Promise<void> {
  const endpointId = endpoint._id.toString();
  const key = `${projectId}:${endpointId}`;
  if (inFlight.has(key)) return;

  inFlight.add(key);
  const startedAt = Date.now();
  let statusCode: number | null = null;
  let responseTimeMs: number | null = null;
  let errorMessage: string | null = null;
  let status: "healthy" | "down" = "down";

  try {
    const response = await fetch(endpoint.url, {
      method: endpoint.method,
      redirect: "follow",
      signal: AbortSignal.timeout(endpoint.timeoutMs),
    });
    statusCode = response.status;
    responseTimeMs = Date.now() - startedAt;
    status = endpoint.expectedStatusCodes.includes(response.status)
      ? "healthy"
      : "down";
    if (status === "down") {
      errorMessage = `Unexpected HTTP status ${response.status}.`;
    }
    await response.body?.cancel();
  } catch (error) {
    responseTimeMs = Date.now() - startedAt;
    errorMessage = error instanceof Error
      ? error.message.slice(0, 500)
      : "Endpoint request failed.";
  }

  try {
    await recordEndpointCheck({
      projectId,
      endpointId,
      status,
      responseTimeMs,
      statusCode,
      errorMessage,
      checkedAt: new Date(),
    });
  } finally {
    inFlight.delete(key);
  }
}

async function runMonitoringCycle(): Promise<void> {
  if (running) return;
  running = true;

  try {
    const projects = await ProjectModel.find({
      "endpoints.enabled": true,
    }).select("_id endpoints").lean().exec();

    const now = Date.now();
    const checks: Promise<void>[] = [];

    for (const project of projects) {
      for (const endpoint of project.endpoints) {
        if (!endpoint.enabled) continue;

        const lastCheckedAt = endpoint.lastCheckedAt?.getTime() ?? 0;
        if (now - lastCheckedAt < endpoint.intervalMs) continue;

        checks.push(checkEndpoint(project._id.toString(), endpoint));
      }
    }

    await Promise.allSettled(checks);
  } finally {
    running = false;
  }
}

export function startEndpointMonitoring(): void {
  if (workerTimer) return;
  void runMonitoringCycle();
  workerTimer = setInterval(() => void runMonitoringCycle(), WORKER_INTERVAL_MS);
  workerTimer.unref();
}

export function stopEndpointMonitoring(): void {
  if (workerTimer) clearInterval(workerTimer);
  workerTimer = null;
}
