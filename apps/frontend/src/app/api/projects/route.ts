import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

function backendUrl(path: string) {
  const base = process.env.signaldesk_API_URL?.trim();
  if (!base) throw new Error("SignalDesk API URL is not configured.");
  return new URL(path, base.endsWith("/") ? base : `${base}/`);
}

async function proxy(request: NextRequest, method: "GET" | "POST") {
  const token = request.cookies.get("signaldesk_access_token")?.value;
  if (!token) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });

  try {
    const response = await fetch(backendUrl("api/v1/projects"), {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(method === "POST" ? { "Content-Type": "application/json" } : {}),
      },
      ...(method === "POST" ? { body: await request.text() } : {}),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const payload = await response.json().catch(() => ({ error: "INVALID_BACKEND_RESPONSE" }));
    return NextResponse.json(payload, { status: response.status });
  } catch {
    return NextResponse.json({ error: "PROJECT_SERVICE_UNAVAILABLE" }, { status: 502 });
  }
}

export function GET(request: NextRequest) {
  return proxy(request, "GET");
}

export function POST(request: NextRequest) {
  return proxy(request, "POST");
}
