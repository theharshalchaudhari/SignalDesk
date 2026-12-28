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

  try {
    const response = await fetch(endpoint.url, {
      method: endpoint.method,
      redirect: "follow",
      signal: AbortSignal.timeout(endpoint.timeoutMs),
    });
    const responseTimeMs = Date.now() - startedAt;
    const healthy = endpoint.expectedStatusCodes.includes(response.status);

    await recordEndpointCheck({
      projectId,
      endpointId,
      status: healthy ? "healthy" : "down",
      responseTimeMs,
      statusCode: response.status,
      errorMessage: healthy
        ? null
        : `Unexpected HTTP status ${response.status}.`,
      checkedAt: new Date(),
    });
  } catch (error) {
    await recordEndpointCheck({
      projectId,
      endpointId,
      status: "down",
      responseTimeMs: Date.now() - startedAt,
      statusCode: null,
      errorMessage: error instanceof Error
        ? error.message.slice(0, 500)
        : "Endpoint request failed.",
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
