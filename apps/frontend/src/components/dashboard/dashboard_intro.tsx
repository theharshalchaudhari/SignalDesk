"use client";

import { useCallback, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { useAuthSession } from "@/components/auth/AuthProvider";

export default function DashboardIntro() {
  const { sessionUser, sessionStatus, refreshSession } = useAuthSession();
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshError(null);
    setRefreshing(true);
    try {
      await refreshSession();
    } catch (error) {
      setRefreshError(error instanceof Error ? error.message : "Unable to verify the current session.");
    } finally {
      setRefreshing(false);
    }
  }, [refreshSession]);

  const statusLabel =
    sessionStatus === "authenticated" ? "Authenticated" :
    sessionStatus === "unavailable" ? "Unavailable" :
    sessionStatus === "unauthenticated" ? "Signed out" : "Verifying";

  return (
    <>
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-[10px] leading-4 text-muted-foreground">
            <span>Workspace</span><span className="text-muted-foreground/60">/</span><span className="text-foreground">Overview</span>
          </div>
          <h1 className="mt-[9px] text-[25px] font-semibold leading-[32px] tracking-[-0.7px] text-foreground">
            Welcome back, {sessionStatus === "authenticated" ? sessionUser?.fullName.split(/\s+/)[0] : "…"}
          </h1>
          <p className="mt-[3px] text-[11px] leading-[17px] text-muted-foreground">Monitor service health and coordinate incident response.</p>
        </div>
        <div className="flex items-center gap-1.5 pb-[1px]">
          <span className="inline-flex h-[30px] items-center gap-[7px] rounded-full border border-border bg-muted/60 px-[11px] text-[10px] text-muted-foreground">
            <span className={`size-[7px] rounded-full ${
              sessionStatus === "authenticated" ? "bg-emerald-500" :
              sessionStatus === "unavailable" ? "bg-destructive" : "bg-muted-foreground"
            }`} />
            {statusLabel}
          </span>
          <button type="button" onClick={() => void handleRefresh()} disabled={refreshing || sessionStatus === "checking"} aria-label="Refresh session" className="flex size-[32px] items-center justify-center rounded-full border border-border bg-muted/60 text-muted-foreground transition-colors hover:text-foreground disabled:cursor-wait disabled:opacity-50">
            <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
          </button>
        </div>
      </section>
      {refreshError || sessionStatus === "unavailable" ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 p-3.5">
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-destructive" />
          <div>
            <p className="text-xs font-medium text-foreground">Session verification unavailable</p>
            <p className="mt-1 text-[10px] leading-4 text-muted-foreground">{refreshError || "The API could not verify your session. Check backend and database connectivity."}</p>
          </div>
        </div>
      ) : null}
    </>
  );
}
