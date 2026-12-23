"use client";

import { Braces, Check, FileSpreadsheet, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { COURSE_CATALOG, type CourseItem } from "@signaldesk/course-catalog";
import {
  clearFirebaseClientSession,
  signInWithGoogleSession,
} from "@signaldesk/auth-web/firebase";
import { readSessionUser, type signaldeskSessionUser } from "@/lib/auth/session";

const COURSE_ART = {
  "python-dev": Braces,
  java: Braces,
  "advance-excel": FileSpreadsheet,
  "cyber-security": ShieldCheck,
} satisfies Record<CourseItem["id"], typeof Braces>;

function formatPrice(amountPaise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amountPaise / 100);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function responseJson(response: Response): Promise<unknown> {
  return response.json().catch(() => null);
}

function responseError(payload: unknown, fallback: string): string {
  return isRecord(payload) && typeof payload.error === "string"
    ? payload.error
    : fallback;
}

function readEnrollmentIds(value: unknown): string[] {
  if (!isRecord(value) || !Array.isArray(value.enrollments)) {
    throw new Error("The enrollment service returned an invalid response.");
  }

  return value.enrollments.map((entry) => {
    if (!isRecord(entry) || typeof entry.courseId !== "string") {
      throw new Error("The enrollment service returned an invalid course.");
    }
    return entry.courseId;
  });
}

export default function CourseCatalog() {
  const [sessionUser, setSessionUser] = useState<signaldeskSessionUser | null>(
    null,
  );
  const [sessionChecked, setSessionChecked] = useState(false);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<Set<string>>(
    new Set(),
  );
  const [enrollingCourseId, setEnrollingCourseId] = useState<string | null>(
    null,
  );
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const handleSessionInvalidated = () => {
      setSessionUser(null);
      setEnrolledCourseIds(new Set());
    };
    window.addEventListener(
      "signaldesk:session-invalidated",
      handleSessionInvalidated,
    );

    void (async () => {
      try {
        const sessionResponse = await fetch("/api/auth/session", {
          credentials: "same-origin",
          cache: "no-store",
        });
        if (sessionResponse.status === 401) {
          await clearFirebaseClientSession();
          return;
        }
        if (!sessionResponse.ok) {
          throw new Error("Unable to check your sign-in status.");
        }

        const user = readSessionUser(await responseJson(sessionResponse));
        if (!user) {
          throw new Error("The session service returned an invalid profile.");
        }
        if (!cancelled) setSessionUser(user);

        const enrollmentResponse = await fetch("/api/enrollments", {
          credentials: "same-origin",
          cache: "no-store",
        });
        if (enrollmentResponse.status === 401) {
          await clearFirebaseClientSession();
          if (!cancelled) setSessionUser(null);
          return;
        }
        if (!enrollmentResponse.ok) {
          throw new Error("Unable to load your course enrollments.");
        }
        const enrollmentIds = readEnrollmentIds(
          await responseJson(enrollmentResponse),
        );
        if (!cancelled) setEnrolledCourseIds(new Set(enrollmentIds));
      } catch (cause) {
        if (!cancelled) {
          console.error("Unable to load course enrollment status.", cause);
          setActionError(
            cause instanceof Error
              ? cause.message
              : "Unable to check your sign-in status.",
          );
        }
      } finally {
        if (!cancelled) setSessionChecked(true);
      }
    })();

    return () => {
      cancelled = true;
      window.removeEventListener(
        "signaldesk:session-invalidated",
        handleSessionInvalidated,
      );
    };
  }, []);

  const beginEnrollment = async (course: CourseItem) => {
    if (!sessionChecked || enrollingCourseId || isSigningIn) return;

    setActionMessage(null);
    setActionError(null);
    let user = sessionUser;

    try {
      if (!user) {
        setIsSigningIn(true);
        const result = await signInWithGoogleSession();
        user = readSessionUser(result);
        if (!user) {
          throw new Error("The sign-in service returned an invalid profile.");
        }
        setSessionUser(user);
      }

      setIsSigningIn(false);
      setEnrollingCourseId(course.id);
      const response = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({ courseId: course.id }),
      });
      const payload = await responseJson(response);

      if (response.status === 401) {
        setSessionUser(null);
        await clearFirebaseClientSession();
        throw new Error("Your session expired. Please sign in again.");
      }
      if (response.status === 409) {
        setEnrolledCourseIds((current) => new Set(current).add(course.id));
        setActionMessage(`You are already enrolled in ${course.title}.`);
        return;
      }
      if (!response.ok) {
        throw new Error(
          responseError(payload, "Unable to enroll in this course."),
        );
      }

      setEnrolledCourseIds((current) => new Set(current).add(course.id));
      setActionMessage(
        `You are enrolled in ${course.title}. No payment has been taken.`,
      );
    } catch (cause) {
      setActionError(
        cause instanceof Error
          ? cause.message
          : "Course enrollment could not be completed.",
      );
    } finally {
      setIsSigningIn(false);
      setEnrollingCourseId(null);
    }
  };

  const isBusy = isSigningIn || enrollingCourseId !== null || !sessionChecked;

  return (
    <main className="min-h-dvh px-5 pb-20 pt-32 text-foreground sm:px-8 sm:pt-36">
      <section
        aria-labelledby="course-catalog-heading"
        className="mx-auto max-w-7xl"
      >
        <div className="mb-10 flex flex-col gap-4 border-b border-border/60 pb-7 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Signaldesk Courses
            </p>
            <h1
              id="course-catalog-heading"
              className="text-4xl font-normal tracking-tight sm:text-6xl"
            >
              Choose your next skill
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Explore practical learning paths and enroll in a course.
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            Limited-time launch offer · 50% off
          </p>
        </div>

        <p className="mb-6 rounded-2xl border border-border/70 bg-card px-5 py-4 text-sm text-muted-foreground">
          Enrollment is currently free. Sign in to save your course enrollment;
          online payment will be added later.
        </p>
        {actionMessage && (
          <p
            role="status"
            className="mb-4 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm text-foreground"
          >
            {actionMessage}
          </p>
        )}
        {actionError && (
          <p role="alert" className="mb-4 text-sm text-destructive">
            {actionError}
          </p>
        )}

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {COURSE_CATALOG.map((course) => {
            const CourseIcon = COURSE_ART[course.id];
            const isEnrolled = enrolledCourseIds.has(course.id);
            const isEnrolling = enrollingCourseId === course.id;
            const buttonLabel = isEnrolled
              ? "Enrolled"
              : isEnrolling
                ? "Saving enrollment..."
                : isSigningIn
                  ? "Signing in..."
                  : !sessionChecked
                    ? "Checking sign-in..."
                    : "Enroll Now";

            return (
              <article
                key={course.id}
                className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-lg shadow-black/5"
              >
                <div className="relative flex h-36 items-center justify-center overflow-hidden bg-gradient-to-br from-primary/20 via-primary/5 to-secondary/20">
                  <span className="absolute right-4 top-4 rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">
                    50% OFF
                  </span>
                  <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-white/30 bg-background/80 text-primary shadow-xl">
                    <CourseIcon aria-hidden="true" className="h-10 w-10" />
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                    {course.title}
                  </h2>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {course.description}
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-foreground/90">
                    {course.highlights.slice(0, 4).map((highlight) => (
                      <li key={highlight} className="flex items-start gap-2">
                        <Check
                          aria-hidden="true"
                          className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                        />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-6">
                    <div className="mb-4 flex items-end gap-3">
                      <span className="text-2xl font-bold">
                        {formatPrice(course.pricePaise)}
                      </span>
                      <span className="pb-0.5 text-sm text-muted-foreground line-through">
                        {formatPrice(course.originalPricePaise)}
                      </span>
                      <span className="ml-auto text-xs font-medium text-secondary">
                        Save 50%
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void beginEnrollment(course)}
                      disabled={isBusy || isEnrolled}
                      className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {buttonLabel}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
