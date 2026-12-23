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

  return (
    <main className="flex min-h-dvh items-center justify-center px-5 text-foreground">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
        Dashboard
      </h1>
    </main>
  );
}
