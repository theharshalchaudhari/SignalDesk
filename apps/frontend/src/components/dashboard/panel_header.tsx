export default function PanelHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: string;
}) {
  return (
    <div className="flex min-h-[35px] items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-[13px] font-semibold leading-5 text-card-foreground">{title}</h2>
        <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground/75">{description}</p>
      </div>
      {action ? (
        <span className="shrink-0 rounded-full border border-border px-2.5 py-[5px] text-[10px] leading-none text-muted-foreground">
          {action}
        </span>
      ) : null}
    </div>
  );
}
