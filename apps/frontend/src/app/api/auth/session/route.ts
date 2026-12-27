import type { NextRequest } from "next/server";
import { proxyAuthenticatedRequest } from "@/lib/server/backend-proxy";

export const runtime = "nodejs";

export function GET(request: NextRequest) {
  return proxyAuthenticatedRequest(request, "/api/v1/auth/session", "GET");
}
