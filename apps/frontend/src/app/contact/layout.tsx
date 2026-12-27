import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Signaldesk about course enrollment, free demo classes, and school or campus partnerships.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact Signaldesk",
    description:
      "Ask Signaldesk about course enrollment, free demo classes, and partnerships.",
    url: "/contact",
    type: "website",
    locale: "en_IN",
    siteName: "Signaldesk",
  },
};

export default function ContactLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return children;
}
