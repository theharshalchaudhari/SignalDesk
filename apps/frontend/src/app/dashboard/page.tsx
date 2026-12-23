import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const token = (await cookies()).get("signaldesk_access_token")?.value;
  if (!token) redirect("/login?next=%2Fdashboard");

  const apiBaseUrl =
    process.env.signaldesk_API_URL?.trim() ||
    process.env.academy_API_URL?.trim();
  if (!apiBaseUrl) {
    throw new Error("The signaldesk API is not configured for dashboard access.");
  }

  let response: Response;
  try {
    response = await fetch(
      new URL("/api/v1/users/me/early-access", apiBaseUrl),
      {
        headers: { authorization: `Bearer ${token}` },
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      },
    );
  } catch (cause) {
    throw new Error("The signaldesk API could not check dashboard access.", {
      cause,
    });
  }

  if (response.status === 401) {
    redirect("/login?next=%2Fdashboard&sessionExpired=1");
  }
  if (!response.ok) {
    throw new Error(
      `The signaldesk API could not check dashboard access (${response.status}).`,
    );
  }

  const result: unknown = await response.json().catch(() => null);
  if (
    typeof result !== "object" ||
    result === null ||
    !("allowed" in result) ||
    typeof result.allowed !== "boolean"
  ) {
    throw new Error("The signaldesk API returned an invalid access response.");
  }

  if (result.allowed) {
    return (
      <main className="flex min-h-dvh items-center justify-center px-5 pt-20 text-foreground">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
          Dashboard
        </h1>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 pt-20 text-center text-foreground">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
        Livesignaldesk isn&apos;t available for you yet
      </h1>
      <p className="mt-4 text-base text-muted-foreground sm:text-lg">
        You will be notified once its available
      </p>
    </main>
  );
}
