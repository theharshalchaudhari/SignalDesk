import type { NextRequest } from "next/server";
import {
  proxyAuthenticatedRequest,
  readJsonBody,
} from "@/lib/server/backend-proxy";

export const runtime = "nodejs";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ projectId: string }> },
) {
  const body = await readJsonBody(request);
  if (typeof body !== "string") return body;

  const { projectId } = await context.params;
  return proxyAuthenticatedRequest(
    request,
    `/api/v1/projects/${encodeURIComponent(projectId)}/endpoints`,
    "POST",
    body,
  );
}
