import type { LucideIcon } from "lucide-react";
import EmptyState from "./empty_state";
import PanelHeader from "./panel_header";

export default function DashboardPanel({
  title,
  description,
  action,
  icon,
  emptyTitle,
  emptyDescription,
  id,
  className,
}: {
  title: string;
  description: string;
  action?: string;
  icon: LucideIcon;
  emptyTitle: string;
  emptyDescription: string;
  id?: string;
  className: string;
}) {
  return (
    <article
      id={id}
      className={`flex min-h-0 flex-col rounded-[15px] border border-border bg-card p-4 sm:p-[17px] ${className}`}
    >
      <PanelHeader title={title} description={description} action={action} />
      <EmptyState icon={icon} title={emptyTitle} description={emptyDescription} />
    </article>
  );
}
