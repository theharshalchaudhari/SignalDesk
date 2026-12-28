import type { NextRequest } from "next/server";
import { proxyAuthenticatedRequest } from "@/lib/server/backend-proxy";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await context.params;
  return proxyAuthenticatedRequest(
    request,
    `/api/v1/projects/${encodeURIComponent(projectId)}/incidents`,
    "GET",
  );
}
