"use client";
import { Bell, Blocks, Settings2, Shield, Users } from "lucide-react";
export type SettingsTab = "general" | "integration" | "members" | "notification" | "security";
const items = [
  { id: "general", label: "General", icon: Settings2 },
  { id: "members", label: "Access & Members", icon: Users },
  { id: "integration", label: "Integrations", icon: Blocks },
  { id: "notification", label: "Notifications", icon: Bell },
  { id: "security", label: "Security & API", icon: Shield },
] as const;
export default function SettingsSidebar({ active, onChange }: { active: SettingsTab; onChange: (tab: SettingsTab) => void }) {
  return <aside className="flex h-full min-h-0 flex-col rounded-2xl border border-border bg-card/50 p-3 sm:p-4">
    <div className="px-2 pb-5 pt-2"><h2 className="text-base font-semibold text-foreground">Project Settings</h2><p className="mt-1.5 max-w-[15rem] text-sm leading-5 text-muted-foreground">Manage your project configuration, access, and integrations.</p></div>
    <nav aria-label="Project settings" className="flex flex-1 flex-col gap-1">{items.map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => onChange(id)} aria-current={active === id ? "page" : undefined} className={`flex min-h-10 items-center gap-3 rounded-lg px-3 text-left text-sm font-medium transition-colors ${active === id ? "bg-primary/15 text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}><Icon className="size-[17px] shrink-0" /><span>{label}</span></button>)}</nav>
  </aside>;
}
