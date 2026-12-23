"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { ThemeToggle } from "../layout/ThemeToggle";
import {
  clearFirebaseClientSession,
  signInWithGoogleSession,
} from "@signaldesk/auth-web/firebase";
import { readSessionUser, type signaldeskSessionUser } from "@/lib/auth/session";

const navigationItems = [
  { href: "/#overview", label: "Overview" },
  { href: "/#workflow", label: "Workflow" },
  { href: "/#architecture", label: "Architecture" },
];

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const navRef = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sessionUser, setSessionUser] = useState<signaldeskSessionUser | null>(
    null,
  );
  const [sessionChecked, setSessionChecked] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [isAccessingDashboard, setIsAccessingDashboard] = useState(false);
  const sessionCheckPromise = useRef<Promise<signaldeskSessionUser | null> | null>(
    null,
  );
  const lastScroll = useRef(0);
  const isDesktop = useRef(false);

  const checkSession = useCallback(async () => {
    const response = await fetch("/api/auth/session", {
      credentials: "same-origin",
      cache: "no-store",
    });
    if (response.status === 401) {
      setSessionUser(null);
      await clearFirebaseClientSession();
      return null;
    }
    if (!response.ok) {
      throw new Error("Unable to check your sign-in status. Please try again.");
    }

    const payload: unknown = await response.json().catch(() => null);
    const user = readSessionUser(payload);
    if (!user)
      throw new Error("The session service returned an invalid profile.");
    setSessionUser(user);
    return user;
  }, []);

  const refreshSession = useCallback(() => {
    setSessionChecked(false);
    const pending = checkSession();
    sessionCheckPromise.current = pending;
    void pending
      .catch((error: unknown) => {
        console.error("Unable to check the signaldesk session.", error);
      })
      .finally(() => setSessionChecked(true));
    return pending;
  }, [checkSession]);

  useEffect(() => {
    const isExpiredSessionRedirect =
      window.location.pathname === "/login" &&
      new URLSearchParams(window.location.search).get("sessionExpired") === "1";
    if (!isExpiredSessionRedirect) refreshSession();

    const handleSessionUpdated = (event: Event) => {
      const user =
        event instanceof CustomEvent ? readSessionUser(event.detail) : null;
      if (user) {
        setSessionUser(user);
        setSessionChecked(true);
      } else {
        refreshSession();
      }
    };
    window.addEventListener("signaldesk:session-updated", handleSessionUpdated);
    const handleSessionInvalidated = () => {
      setSessionUser(null);
      setSessionChecked(true);
      if (window.location.pathname.startsWith("/dashboard")) {
        router.replace("/login?next=%2Fdashboard");
      }
    };
    window.addEventListener(
      "signaldesk:session-invalidated",
      handleSessionInvalidated,
    );
    return () => {
      window.removeEventListener(
        "signaldesk:session-updated",
        handleSessionUpdated,
      );
      window.removeEventListener(
        "signaldesk:session-invalidated",
        handleSessionInvalidated,
      );
    };
  }, [refreshSession, router]);

  useEffect(() => {
    if (
      pathname !== "/login" ||
      new URLSearchParams(window.location.search).get("sessionExpired") !== "1"
    ) {
      return;
    }

    const url = new URL(window.location.href);
    url.searchParams.delete("sessionExpired");
    window.history.replaceState(window.history.state, "", url);
    void fetch("/api/auth/session", {
      credentials: "same-origin",
      cache: "no-store",
    })
      .catch((error: unknown) => {
        console.error("Unable to clear the expired signaldesk session.", error);
      })
      .finally(() => clearFirebaseClientSession())
      .catch((error: unknown) => {
        console.error("Unable to clear Firebase client credentials.", error);
      });
  }, [pathname]);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 48rem)");
    const updateViewport = () => {
      isDesktop.current = desktopQuery.matches;
      lastScroll.current = window.scrollY;
      if (!desktopQuery.matches) setShow(true);
    };

    updateViewport();
    desktopQuery.addEventListener("change", updateViewport);
    return () => desktopQuery.removeEventListener("change", updateViewport);
  }, []);

  const handleDashboardAccess = async () => {
    if (isAccessingDashboard) return;
    setIsAccessingDashboard(true);
    setSessionError(null);
    try {
      let user = sessionUser;
      if (!sessionChecked) {
        user = await (sessionCheckPromise.current ?? refreshSession());
      }
      if (user) {
        setSessionUser(user);
        router.push("/dashboard");
        return;
      }

      const result = await signInWithGoogleSession();
      const signedInUser = readSessionUser(result);
      if (!signedInUser)
        throw new Error("The sign-in service returned an invalid profile.");
      setSessionUser(signedInUser);
      router.push("/dashboard");
    } catch (error) {
      setSessionError(
        error instanceof Error
          ? error.message
          : "Google sign-in could not be completed.",
      );
    } finally {
      setIsAccessingDashboard(false);
    }
  };

  const accessLabel =
    sessionUser || !sessionChecked ? "Dashboard" : "Sign in";
  const accessButton = (
    <button
      type="button"
      onClick={() => void handleDashboardAccess()}
      disabled={isAccessingDashboard}
      aria-label={accessLabel}
      className="group relative flex items-center gap-2.5 whitespace-nowrap rounded-full bg-secondary px-6 py-3 text-sm font-semibold text-secondary-foreground transition-all hover:opacity-95 active:scale-95 disabled:cursor-wait disabled:opacity-75 sm:px-7 sm:py-3.5 sm:text-base"
    >
      <span>{accessLabel}</span>
    </button>
  );

  return (
    <>
      <nav
        aria-label="Main navigation"
        className={`fixed top-5 left-1/2 z-50 flex w-full -translate-x-1/2 justify-center h-15 lg:h-auto px-3 transition-transform duration-300 ease-out sm:top-6 sm:px-6 ${
          show || menuOpen ? "translate-y-0" : "-translate-y-36"
        }`}
      >
        <div
          ref={navRef}
          className="flex w-full max-w-6xl items-center justify-between gap-2 rounded-full bg-[#12161c]/95 px-4 py-1.5 text-white shadow-xl ring-1 ring-[#3b5bff]/40 backdrop-blur-2xl will-change-[max-width,padding] sm:gap-3 sm:px-8 sm:py-2"
        >
          <div className="relative flex min-w-0 shrink-0 items-center">
            <Link href="/" aria-label="signaldesk Home">
              <Image
                src="/Logo.svg"
                alt="SignalDesk Logo"
                width={909}
                height={226}
                sizes="(max-width: 639px) 152px, (max-width: 1023px) 176px, 208px"
                className="h-auto w-38 sm:w-44 lg:w-52"
              />
            </Link>
          </div>

          <div className="hidden items-center gap-1 md:flex lg:gap-2">
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white lg:px-5 lg:text-base"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <div className="relative flex shrink-0 items-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-secondary/40 blur-[18px]"
              />
              {accessButton}
            </div>

            <div className="relative shrink-0">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-primary/40 blur-[18px]"
              />
              <ThemeToggle />
            </div>
          </div>

          <button
            type="button"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 active:scale-95 md:hidden"
          >
            {menuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-[#0c0f14]/98 px-4 pt-24 pb-7 text-white backdrop-blur-2xl md:hidden"
        >
          <div className="mx-auto flex w-full max-w-md flex-col gap-4">
            <div className="flex flex-col divide-y divide-white/10 overflow-hidden rounded-3xl bg-white/[0.04] ring-1 ring-white/10">
              {navigationItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between px-5 py-4 text-base font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-white active:bg-white/15"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="h-4 w-4 text-white/50" />
                </Link>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                void handleDashboardAccess();
              }}
              disabled={isAccessingDashboard}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-secondary px-6 text-sm font-semibold text-secondary-foreground shadow-lg transition-all hover:opacity-95 active:scale-[0.99] disabled:cursor-wait disabled:opacity-75"
            >
              <span>{accessLabel}</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {sessionError && (
        <p
          role="alert"
          className="fixed right-4 top-24 z-[100] max-w-sm rounded-xl border border-destructive/30 bg-background px-4 py-3 text-sm text-destructive shadow-lg"
        >
          {sessionError}
        </p>
      )}
    </>
  );
}
