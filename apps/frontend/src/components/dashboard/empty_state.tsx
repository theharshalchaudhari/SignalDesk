import type { LucideIcon } from "lucide-react";

export default function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
      <span className="flex size-10 items-center justify-center rounded-[13px] border border-border bg-muted text-muted-foreground">
        <Icon size={18} strokeWidth={1.6} />
      </span>
      <h3 className="mt-3 text-[12px] font-medium leading-5 text-card-foreground">{title}</h3>
      <p className="mt-1 max-w-[290px] text-[10px] leading-[16px] text-muted-foreground/75">{description}</p>
    </div>
  );
}
