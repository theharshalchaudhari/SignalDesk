import { NextRequest, NextResponse } from "next/server";

const MAX_BODY_BYTES = 20_000;

function json(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

function expireSessionCookie(response: NextResponse) {
  response.cookies.set("signaldesk_access_token", "", {
    httpOnly: true,
    maxAge: 0,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    ...(process.env.NODE_ENV === "production" ? { domain: ".signaldesk.in" } : {}),
  });
  return response;
}

function sameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export async function readJsonBody(
  request: NextRequest,
): Promise<string | NextResponse> {
  if (Number(request.headers.get("content-length") ?? "0") > MAX_BODY_BYTES) {
    return json({ error: "Request is too large." }, 413);
  }

  const body = await request.text();
  if (new TextEncoder().encode(body).byteLength > MAX_BODY_BYTES) {
    return json({ error: "Request is too large." }, 413);
  }
  try {
    JSON.parse(body);
  } catch {
    return json({ error: "Enter a valid request." }, 400);
  }
  return body;
}

export async function proxyAuthenticatedRequest(
  request: NextRequest,
  path: string,
  method: "GET" | "PATCH" | "POST",
  body?: string,
): Promise<NextResponse> {
  if (method !== "GET" && !sameOrigin(request)) {
    return json({ error: "Invalid request origin." }, 403);
  }

  const accessToken = request.cookies.get("signaldesk_access_token")?.value;
  if (!accessToken) return json({ error: "Authentication required." }, 401);

  const apiBaseUrl =
    process.env.signaldesk_API_URL?.trim() ||
    process.env.academy_API_URL?.trim();
  if (!apiBaseUrl) {
    return json({ error: "The signaldesk API is not configured." }, 503);
  }

  let upstreamUrl: URL;
  try {
    upstreamUrl = new URL(path, apiBaseUrl);
    if (
      process.env.NODE_ENV === "production" &&
      upstreamUrl.protocol !== "https:"
    ) {
      return json(
        { error: "The signaldesk API must use HTTPS in production." },
        503,
      );
    }
  } catch {
    return json({ error: "The signaldesk API URL is invalid." }, 503);
  }

  try {
    const upstream = await fetch(upstreamUrl, {
      method,
      headers: {
        authorization: `Bearer ${accessToken}`,
        ...(body ? { "content-type": "application/json" } : {}),
      },
      ...(body ? { body } : {}),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const responseBody = await upstream.text();
    const response = new NextResponse(
      upstream.status === 204 ? null : responseBody,
      {
        status: upstream.status,
        headers: {
          "cache-control": "no-store",
          "content-type":
            upstream.headers.get("content-type") ?? "application/json",
        },
      },
    );
    return upstream.status === 401 ? expireSessionCookie(response) : response;
  } catch {
    return json(
      { error: "The signaldesk API could not be reached. Please try again." },
      502,
    );
  }
}
