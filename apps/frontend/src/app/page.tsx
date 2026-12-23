
import type { Metadata } from "next";
import Hero from "@/components/Landing/Hero";
import Courses from "@/components/Landing/courses/Courses";
import Features from "@/components/Landing/features/Features";
import Review from "@/components/Landing/reviews/Review";
import Faq from "@/components/Landing/faq/Faq";
import Checks from "@/components/layout/Checks";

export const metadata: Metadata = {
  title: "SignalDesk | Application Monitoring & Incident Management",
  description:
    "Monitor application health, detect service failures, collect user-reported issues, and manage incidents from one unified platform.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "SignalDesk | Detect Early. Respond Faster.",
    description:
      "Combine automated service monitoring with user-reported issues to detect failures and manage incidents effectively.",
    url: "/",
    type: "website",
    locale: "en_IN",
    siteName: "SignalDesk",
  },
};

export default function SignalDeskHomePage() {
  return (
    <main data-scroll-snap className="relative isolate text-foreground">
      <div
        aria-hidden="true"
        className="landing-snap-section pointer-events-none absolute inset-x-0 top-0"
      />

      <Hero />
      <div className="relative">
        <Checks scrollable />
        <div className="relative z-10">
          <Courses />
          <Features />
          <Review />
          <Faq />
        </div>
      </div>
    </main>
  );
}
