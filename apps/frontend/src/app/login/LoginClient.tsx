"use client";

import Link from "next/link";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";

export default function LoginClient({ returnTo }: { returnTo: string }) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-5 py-24 text-foreground">
      <section className="w-full max-w-md rounded-3xl border border-border bg-card p-7 shadow-xl sm:p-9">
        <p className="text-sm font-semibold uppercase tracking-[0.15em] text-primary">
          Signaldesk
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          Sign in to continue
        </h1>
        <p className="mt-3 mb-7 text-sm leading-relaxed text-muted-foreground">
          Use your Google account to access your signaldesk account.
        </p>
        <GoogleSignInButton returnTo={returnTo} />
        <Link
          href="/"
          className="mt-6 inline-flex text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Back to Signaldesk
        </Link>
      </section>
    </main>
  );
}
