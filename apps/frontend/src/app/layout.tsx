import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Poppins } from "next/font/google";
import "./globals.css";
import SmoothScrolling from "../components/layout/SmoothScrolling";
import ThemeInit from "@/components/layout/ThemeInit";
import { AuthProvider } from "@/components/auth/AuthProvider";
import SiteChrome from "@/components/layout/SiteChrome";
import { SITE_URL } from "@/lib/seo";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "SignalDesk | Application Monitoring & Incident Management",
    template: "%s | SignalDesk",
  },
  description:
    "Monitor application health, detect service failures, collect user-reported issues, and manage incidents from one unified platform.",
  applicationName: "SignalDesk",
  authors: [{ name: "SignalDesk" }],
  creator: "SignalDesk",
  publisher: "SignalDesk",
  keywords: [
    "SignalDesk",
    "application monitoring",
    "incident management",
    "service health monitoring",
    "uptime monitoring",
    "error tracking",
    "incident response",
    "user issue reporting",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "SignalDesk",
    title: "SignalDesk | Detect Early. Respond Faster.",
    description:
      "Monitor services, detect failures, and manage incidents with automated health checks and user-reported issues.",
  },
  twitter: {
    card: "summary_large_image",
    title: "SignalDesk | Detect Early. Respond Faster.",
    description:
      "Application monitoring and incident management in one unified platform.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function SignalDeskLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={poppins.className}>
        <ThemeInit />
        <AuthProvider>
          <SmoothScrolling>
            <SiteChrome>{children}</SiteChrome>
          </SmoothScrolling>
        </AuthProvider>
      </body>
    </html>
  );
}
