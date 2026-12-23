import { handleFirebaseLogin } from "@signaldesk/auth-web/server";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";

export function POST(request: NextRequest) {
  return handleFirebaseLogin(request);
}
