import { env } from "../../config/env.js";

export interface EndpointStatusInput {
  projectId: string;
  endpointId: string;
  status: "healthy" | "degraded" | "down" | "unknown";
  responseTimeMs?: number | null;
  statusCode?: number | null;
  errorMessage?: string | null;
  checkedAt: Date;
}

export async function upsertEndpointStatus(input: EndpointStatusInput): Promise<void> {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Supabase endpoint status storage is not configured.");
  }

  const baseUrl = env.SUPABASE_URL.replace(/\/$/, "");
  const response = await fetch(
    `${baseUrl}/rest/v1/endpoint_status?on_conflict=project_id,endpoint_id`,
    {
      method: "POST",
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify({
        project_id: input.projectId,
        endpoint_id: input.endpointId,
        status: input.status,
        response_time_ms: input.responseTimeMs ?? null,
        status_code: input.statusCode ?? null,
        error_message: input.errorMessage ?? null,
        checked_at: input.checkedAt.toISOString(),
      }),
      signal: AbortSignal.timeout(5_000),
    },
  );

  if (!response.ok) {
    throw new Error(`Supabase status write failed with HTTP ${response.status}.`);
  }
}
