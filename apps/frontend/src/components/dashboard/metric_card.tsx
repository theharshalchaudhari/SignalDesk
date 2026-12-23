import type { LucideIcon } from "lucide-react";

type MetricTone = "blue" | "red" | "purple" | "green";

const toneClasses: Record<MetricTone, string> = {
  blue: "bg-accent text-accent-foreground",
  red: "bg-primary/10 text-primary",
  purple: "bg-muted text-muted-foreground",
  green: "bg-secondary text-secondary-foreground",
};

export default function MetricCard({
  label,
  description,
  icon: Icon,
  tone,
}: {
  label: string;
  description: string;
  icon: LucideIcon;
  tone: MetricTone;
}) {
  return (
    <article className="flex min-h-[122px] flex-col justify-between rounded-[15px] border border-border bg-card p-4 sm:p-[17px]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] leading-5 text-muted-foreground">{label}</p>
        <span className={`flex size-9 shrink-0 items-center justify-center rounded-[10px] ${toneClasses[tone]}`}>
          <Icon size={17} strokeWidth={1.7} />
        </span>
      </div>
      <p className="text-[29px] font-semibold leading-none tracking-tight text-card-foreground">—</p>
      <p className="text-[11px] leading-[17px] text-muted-foreground/75">{description}</p>
    </article>
  );
}
