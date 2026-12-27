import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ projectId: string }> },
) {
  const token = request.cookies.get("signaldesk_access_token")?.value;
  if (!token) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });

  const base = process.env.signaldesk_API_URL?.trim();
  if (!base) return NextResponse.json({ error: "API_NOT_CONFIGURED" }, { status: 503 });

  try {
    const { projectId } = await context.params;
    const url = new URL(`api/v1/projects/${encodeURIComponent(projectId)}`, base.endsWith("/") ? base : `${base}/`);
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const payload = await response.json().catch(() => ({ error: "INVALID_BACKEND_RESPONSE" }));
    return NextResponse.json(payload, { status: response.status });
  } catch {
    return NextResponse.json({ error: "PROJECT_SERVICE_UNAVAILABLE" }, { status: 502 });
  }
}
