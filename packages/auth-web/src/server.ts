const MAX_BODY_BYTES = 20_000;

function json(body: Record<string, unknown>, status = 200) {
  return Response.json(body, { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function setSessionCookie(response: Response, accessToken: string) {
  const headers = new Headers(response.headers);
  const cookie = [
    `signaldesk_access_token=${encodeURIComponent(accessToken)}`,
    "Path=/",
    `Max-Age=${7 * 24 * 60 * 60}`,
    "HttpOnly",
    "SameSite=Lax",
    ...(process.env.NODE_ENV === "production"
      ? ["Secure", "Domain=.signaldesk.in"]
      : []),
  ].join("; ");
  headers.append("Set-Cookie", cookie);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function createFirebaseSession(
  request: Request,
  idToken: string,
): Promise<Response> {
  if (!isSameOrigin(request)) return json({ error: "Invalid request origin." }, 403);
  if (idToken.length < 1 || idToken.length > 16_384) {
    return json({ error: "A valid Firebase ID token is required." }, 400);
  }

  const apiBaseUrl =
    process.env.signaldesk_API_URL?.trim() ||
    process.env.academy_API_URL?.trim();
  if (!apiBaseUrl) return json({ error: "Sign-in is not configured yet." }, 503);

  let upstreamUrl: URL;
  try {
    upstreamUrl = new URL("/api/v1/auth/firebase", apiBaseUrl);
    if (
      process.env.NODE_ENV === "production" &&
      upstreamUrl.protocol !== "https:"
    ) {
      return json(
        { error: "Sign-in service must use HTTPS in production." },
        503,
      );
    }
  } catch {
    return json({ error: "Sign-in service configuration is invalid." }, 503);
  }

  try {
    const upstream = await fetch(upstreamUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ idToken, clientType: "web" }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const result: unknown = await upstream.json().catch(() => null);

    if (!upstream.ok) {
      const message =
        isRecord(result) && typeof result.message === "string"
          ? result.message
          : "Unable to sign in. Please try again.";
      const status =
        upstream.status >= 500
          ? 502
          : [400, 401, 403, 409, 429].includes(upstream.status)
            ? upstream.status
            : 502;
      return json({ error: message }, status);
    }
    if (
      !isRecord(result) ||
      typeof result.accessToken !== "string" ||
      !("user" in result)
    ) {
      return json(
        { error: "The sign-in service returned an invalid response." },
        502,
      );
    }

    return setSessionCookie(json({ user: result.user }), result.accessToken);
  } catch {
    return json(
      { error: "The sign-in service could not be reached. Please try again." },
      502,
    );
  }
}

export async function handleFirebaseLogin(
  request: Request,
): Promise<Response> {
  if (!isSameOrigin(request)) return json({ error: "Invalid request origin." }, 403);

  if (Number(request.headers.get("content-length") ?? "0") > MAX_BODY_BYTES) {
    return json({ error: "Request is too large." }, 413);
  }

  let body: unknown;
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
      return json({ error: "Request is too large." }, 413);
    }
    body = JSON.parse(rawBody);
  } catch {
    return json({ error: "A Firebase sign-in token is required." }, 400);
  }

  if (!isRecord(body)) {
    return json({ error: "A Firebase sign-in token is required." }, 400);
  }

  const idToken = body.idToken;
  if (typeof idToken !== "string" || idToken.length < 1 || idToken.length > 16_384) {
    return json({ error: "A valid Firebase ID token is required." }, 400);
  }

  return createFirebaseSession(request, idToken);
}
