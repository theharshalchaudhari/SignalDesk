"use client";

import { useState } from "react";
import { readSessionUser, type signaldeskSessionUser } from "@/lib/auth/session";

type GoogleSignInButtonProps = {
  onSignedIn?: (user: signaldeskSessionUser) => void;
  returnTo?: string;
  className?: string;
};

export default function GoogleSignInButton({
  onSignedIn,
  returnTo,
  className = "",
}: GoogleSignInButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { signInWithGoogleSession } =
        await import("@signaldesk/auth-web/firebase");
      const user = readSessionUser(await signInWithGoogleSession());
      if (!user) throw new Error("The sign-in service returned an invalid profile.");

      if (returnTo) {
        window.location.assign(returnTo);
      } else {
        onSignedIn?.(user);
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Google sign-in could not be completed.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleSignIn}
        disabled={isLoading}
        className={`inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60 ${className}`}
      >
        <span aria-hidden="true" className="text-lg font-bold">
          G
        </span>
        {isLoading ? "Signing in..." : "Continue with Google"}
      </button>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
