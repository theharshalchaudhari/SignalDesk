import type { Metadata } from "next";
import Partner from "@/components/for-schools/Partner";

export const metadata: Metadata = {
  title: "For Schools",
  description:
    "Partner with Signaldesk to bring practical technology education and student training programs to your school.",
  alternates: { canonical: "/for-schools" },
  openGraph: {
    title: "School Partnerships | Signaldesk",
    description:
      "Bring practical technology education and student training programs to your school.",
    url: "/for-schools",
    type: "website",
    locale: "en_IN",
    siteName: "Signaldesk",
  },
};

export default function signaldeskHomePage() {
  return (
    <main className="relative isolate text-foreground">
        <Partner/>
    </main>
  );
}