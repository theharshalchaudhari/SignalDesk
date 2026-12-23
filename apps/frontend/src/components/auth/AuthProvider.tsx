"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { clearFirebaseClientSession } from "@signaldesk/auth-web/firebase";
import {
  readSessionUser,
  type signaldeskSessionUser,
} from "@/lib/auth/session";

type SessionStatus =
  | "checking"
  | "authenticated"
  | "unauthenticated"
  | "unavailable";

type AuthSessionContextValue = {
  sessionUser: signaldeskSessionUser | null;
  sessionChecked: boolean;
  sessionStatus: SessionStatus;
  refreshSession: () => Promise<signaldeskSessionUser | null>;
};

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [sessionUser, setSessionUser] =
    useState<signaldeskSessionUser | null>(null);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [sessionStatus, setSessionStatus] =
    useState<SessionStatus>("checking");
  const sessionUserRef = useRef<signaldeskSessionUser | null>(null);
  const sessionRevision = useRef(0);
  const sessionCheckPromise =
    useRef<Promise<signaldeskSessionUser | null> | null>(null);

  const updateSessionUser = useCallback(
    (user: signaldeskSessionUser | null) => {
      sessionUserRef.current = user;
      setSessionUser(user);
      setSessionStatus(user ? "authenticated" : "unauthenticated");
    },
    [],
  );

  const refreshSession = useCallback(() => {
    if (sessionCheckPromise.current) return sessionCheckPromise.current;

    const revision = sessionRevision.current;
    setSessionChecked(false);
    setSessionStatus("checking");

    const pending = (async () => {
      try {
        const response = await fetch("/api/auth/session", {
          credentials: "same-origin",
          cache: "no-store",
        });

        if (revision !== sessionRevision.current) {
          return sessionUserRef.current;
        }

        if (response.status === 401) {
          updateSessionUser(null);
          await clearFirebaseClientSession();
          return null;
        }

        if (!response.ok) {
          const payload: unknown = await response.json().catch(() => null);
          const message =
            typeof payload === "object" &&
            payload !== null &&
            "error" in payload &&
            typeof payload.error === "string"
              ? payload.error
              : `Session verification failed (HTTP ${response.status}).`;
          throw new Error(message);
        }

        const payload: unknown = await response.json().catch(() => null);
        if (revision !== sessionRevision.current) {
          return sessionUserRef.current;
        }

        const user = readSessionUser(payload);
        if (!user) {
          throw new Error("The session service returned an invalid user profile.");
        }

        updateSessionUser(user);
        return user;
      } catch (error) {
        if (revision === sessionRevision.current) {
          setSessionStatus("unavailable");
        }
        throw error;
      } finally {
        if (revision === sessionRevision.current) {
          setSessionChecked(true);
        }
      }
    })();

    sessionCheckPromise.current = pending;
    const clearPending = () => {
      if (sessionCheckPromise.current === pending) {
        sessionCheckPromise.current = null;
      }
    };
    void pending.then(clearPending, clearPending);
    return pending;
  }, [updateSessionUser]);

  useEffect(() => {
    const handleSessionUpdated = (event: Event) => {
      sessionRevision.current += 1;
      const user =
        event instanceof CustomEvent ? readSessionUser(event.detail) : null;
      if (user) {
        updateSessionUser(user);
        setSessionChecked(true);
      } else {
        void refreshSession().catch((error: unknown) => {
          console.error("Unable to check the SignalDesk session.", error);
        });
      }
    };

    const handleSessionInvalidated = () => {
      sessionRevision.current += 1;
      updateSessionUser(null);
      setSessionChecked(true);
      if (window.location.pathname.startsWith("/dashboard")) {
        router.replace("/login?next=%2Fdashboard");
      }
    };

    window.addEventListener("signaldesk:session-updated", handleSessionUpdated);
    window.addEventListener(
      "signaldesk:session-invalidated",
      handleSessionInvalidated,
    );

    const isExpiredSessionRedirect =
      window.location.pathname === "/login" &&
      new URLSearchParams(window.location.search).get("sessionExpired") === "1";

    if (isExpiredSessionRedirect) {
      updateSessionUser(null);
      setSessionChecked(true);
      const url = new URL(window.location.href);
      url.searchParams.delete("sessionExpired");
      window.history.replaceState(window.history.state, "", url);
      void fetch("/api/auth/session", {
        credentials: "same-origin",
        cache: "no-store",
      })
        .catch((error: unknown) => {
          console.error("Unable to clear the expired SignalDesk session.", error);
        })
        .finally(() => clearFirebaseClientSession())
        .catch((error: unknown) => {
          console.error("Unable to clear Firebase client credentials.", error);
        });
    } else {
      void refreshSession().catch((error: unknown) => {
        console.error("Unable to check the SignalDesk session.", error);
      });
    }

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
  }, [refreshSession, router, updateSessionUser]);

  return (
    <AuthSessionContext.Provider
      value={{ sessionUser, sessionChecked, sessionStatus, refreshSession }}
    >
      {children}
    </AuthSessionContext.Provider>
  );
}

export function useAuthSession(): AuthSessionContextValue {
  const context = useContext(AuthSessionContext);
  if (!context) {
    throw new Error("useAuthSession must be used within AuthProvider.");
  }
  return context;
}
