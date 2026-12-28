"use client";

import { Trash2 } from "lucide-react";
import {
  projectSettingsTabs,
  type ProjectSettingsTab,
} from "./settings-tabs";

interface ProjectSettingsSidebarProps {
  activeTab: ProjectSettingsTab;
  onTabChange: (tab: ProjectSettingsTab) => void;
}

export default function ProjectSettingsSidebar({
  activeTab,
  onTabChange,
}: ProjectSettingsSidebarProps) {
  return (
    <aside className="flex h-full min-h-0 flex-col rounded-2xl border border-border bg-card/50 p-3 sm:p-4">
      <div className="px-2 pb-5 pt-2">
        <h2 className="text-base font-semibold text-foreground">Project Settings</h2>
        <p className="mt-1.5 max-w-[15rem] text-sm leading-5 text-muted-foreground">
          Manage your project configuration, access, and integrations.
        </p>
      </div>

      <nav aria-label="Project settings" className="flex flex-1 flex-col gap-1">
        {projectSettingsTabs.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-10 items-center gap-3 rounded-lg px-3 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                active
                  ? "bg-primary/15 text-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <Icon className="size-[17px] shrink-0" strokeWidth={1.8} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-6 border-t border-border pt-3">
        <p className="px-2 pb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Danger zone
        </p>
        <div className="flex min-h-10 items-center gap-3 rounded-lg border border-destructive/25 px-3 text-sm font-medium text-destructive/80">
          <Trash2 className="size-[17px] shrink-0" />
          <span>Delete Project</span>
        </div>
      </div>
    </aside>
  );
}
