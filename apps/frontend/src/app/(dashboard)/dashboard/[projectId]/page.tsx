import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import ProjectDashboard from "@/components/dashboard/ProjectDashboard";

export const metadata: Metadata = {
  title: "Project dashboard",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ProjectDashboardPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const token = (await cookies()).get("signaldesk_access_token")?.value;
  if (!token) redirect("/login?next=%2Fdashboard");

  const { projectId } = await params;
  return <ProjectDashboard projectId={projectId} />;
}
