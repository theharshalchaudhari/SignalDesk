import type { NextRequest } from "next/server";
import {
  proxyAuthenticatedRequest,
  readJsonBody,
} from "@/lib/server/backend-proxy";

export const runtime = "nodejs";

export function GET(request: NextRequest) {
  return proxyAuthenticatedRequest(
    request,
    "/api/v1/users/me/enrollments",
    "GET",
  );
}

export async function POST(request: NextRequest) {
  const body = await readJsonBody(request);
  if (typeof body !== "string") return body;
  return proxyAuthenticatedRequest(
    request,
    "/api/v1/users/me/enrollments",
    "POST",
    body,
  );
}
