import type { Metadata } from "next";
import CourseCatalog from "@/components/Landing/courses/CourseCatalog";

export const metadata: Metadata = {
  title: "Courses",
  description:
    "Explore Signaldesk's practical programming, Excel, and cybersecurity courses. Compare course highlights and enroll online.",
  alternates: { canonical: "/courses" },
  openGraph: {
    title: "Courses | Signaldesk",
    description:
      "Explore practical courses and enroll securely with Signaldesk.",
    url: "/courses",
    type: "website",
    locale: "en_IN",
    siteName: "Signaldesk",
  },
};

export default function CoursesPage() {
  return <CourseCatalog />;
}
