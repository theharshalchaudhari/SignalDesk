import type { NextRequest } from "next/server";
import { proxyAuthenticatedRequest, readJsonBody } from "@/lib/server/backend-proxy";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  return proxyAuthenticatedRequest(request, "/api/v1/projects", "GET");
}

export async function POST(request: NextRequest) {
  const body = await readJsonBody(request);
  if (body instanceof Response) return body;
  return proxyAuthenticatedRequest(request, "/api/v1/projects", "POST", body);
}
