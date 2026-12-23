import DashboardHeader from "./dashboard_header";
import DashboardIntro from "./dashboard_intro";
import DashboardMetrics from "./dashboard_metrics";
import DashboardSections from "./dashboard_sections";
import DashboardFooter from "./dashboard_footer";

export default function DashboardOverview() {
  return (
    <main id="overview" className="min-h-dvh bg-background text-foreground">
      <DashboardHeader />
      <div className="mx-auto max-w-[1234px] px-4 pb-8 pt-[25px] sm:px-5">
        <DashboardIntro />
        <DashboardMetrics />
        <DashboardSections />
        <DashboardFooter />
      </div>
    </main>
  );
}
