import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import DashboardOverview from "@/components/dashboard/dashboard_overview";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const token = (await cookies()).get("signaldesk_access_token")?.value;

  if (!token) {
    redirect("/login?next=%2Fdashboard");
  }

  return <DashboardOverview />;
}
