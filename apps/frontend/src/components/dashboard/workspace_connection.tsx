import PanelHeader from "./panel_header";

type SessionStatus = "checking" | "authenticated" | "unauthenticated" | "unavailable";

export default function WorkspaceConnection({
  status,
  hasUser,
}: {
  status: SessionStatus;
  hasUser: boolean;
}) {
  const authLabel =
    status === "authenticated" ? "Verified" : status === "unavailable" ? "Unavailable" : "Checking";
  const profileLabel = hasUser ? "Loaded" : status === "unavailable" ? "Unavailable" : "Not loaded";

  return (
    <article className="flex min-h-[210px] flex-col rounded-[15px] border border-border bg-card p-4 sm:p-[17px]">
      <PanelHeader title="Workspace connection" description="Current application connectivity" />
      <div className="mt-5 space-y-[15px]">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[10px] text-muted-foreground">Authentication</span>
          <span className="text-[10px] text-muted-foreground">{authLabel}</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[10px] text-muted-foreground">MongoDB profile</span>
          <span className="text-[10px] text-muted-foreground">{profileLabel}</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[10px] text-muted-foreground">Real-time event stream</span>
          <span className="text-[10px] text-muted-foreground/75">Not connected</span>
        </div>
        <p className="rounded-[10px] border border-border bg-muted/60 px-3 py-[10px] text-[10px] leading-[16px] text-muted-foreground">
          Firebase identity and the MongoDB user profile are checked through the shared application session. Service, incident and monitoring metrics will appear when their data endpoints are connected.
        </p>
      </div>
    </article>
  );
}
