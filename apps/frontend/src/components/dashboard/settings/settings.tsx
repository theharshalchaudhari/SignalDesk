"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import {
  Activity, Bell, Check, Copy, Fingerprint, Globe2, Info, KeyRound,
  Link2, LockKeyhole, Server, ShieldCheck, Users, Webhook,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { MonitoredEndpoint } from "../endpoint/EndpointManager";
import ProjectSettingsSidebar from "./settings-sidebar";
import type { ProjectSettingsTab } from "./settings-tabs";

interface ProjectSettingsProps {
  projectId: string;
  projectName: string;
  projectDescription?: string;
  endpoints: MonitoredEndpoint[];
  apiKeyPrefix?: string;
  createdAt?: string;
}

function SettingCard({ icon: Icon, title, description, children }: {
  icon: LucideIcon;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-2xl border border-border bg-card/70 p-4 sm:p-5">
      <div className="mb-5 flex items-start gap-3">
        <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-foreground">
          <Icon className="size-[18px]" strokeWidth={1.8} />
        </div>
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-foreground">{title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function ReadonlyRow({ label, value, copy = false }: {
  label: string;
  value: string;
  copy?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  async function copyValue() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }
  return (
    <div className="grid gap-2 border-t border-border py-3 first:border-0 first:pt-0 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:items-center">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <div className="flex min-w-0 items-center gap-2">
        <span className="min-w-0 flex-1 break-all text-sm text-foreground">{value}</span>
        {copy && <button type="button" onClick={() => void copyValue()} aria-label={copied ? "Copied" : `Copy ${label}`} className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">{copied ? <Check className="size-4 text-emerald-500" /> : <Copy className="size-4" />}</button>}
      </div>
    </div>
  );
}

export default function ProjectSettings({
  projectId, projectName, projectDescription, endpoints, apiKeyPrefix, createdAt,
}: ProjectSettingsProps) {
  const [activeTab, setActiveTab] = useState<ProjectSettingsTab>("general");
  const headings: Record<ProjectSettingsTab, [string, string]> = {
    general: ["General Settings", "Update your project details and core configuration."],
    access: ["Access & Members", "Review project ownership and access information."],
    endpoints: ["Endpoint Configuration", "Review the endpoints configured for this project."],
    api: ["API & Keys", "Manage the API credentials associated with this project."],
    integrations: ["Integrations", "Connect external services to your monitoring workflow."],
    notifications: ["Notifications", "Review notification delivery for monitoring events."],
    advanced: ["Advanced Settings", "Review operational settings and project controls."],
  };
  const [heading, description] = headings[activeTab];

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-4 pb-2 lg:flex-row lg:gap-6">
      <div className="shrink-0 lg:w-[19rem]">
        <ProjectSettingsSidebar activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
      <div className="min-w-0 flex-1">
        <header className="mb-5 px-1">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">{heading}</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
        </header>

        {activeTab === "general" && <div className="grid gap-4 2xl:grid-cols-2">
          <SettingCard icon={Server} title="Project Details" description="Basic information about your project.">
            <ReadonlyRow label="Project name" value={projectName} />
            <ReadonlyRow label="Project ID" value={projectId} copy />
            <ReadonlyRow label="Description" value={projectDescription?.trim() || "No description added"} />
            <ReadonlyRow label="Created on" value={createdAt ? new Date(createdAt).toLocaleDateString() : "Not available"} />
          </SettingCard>
          <SettingCard icon={Users} title="Project Access" description="Manage who can access and manage this project.">
            <div className="overflow-hidden rounded-xl border border-border">
              <div className="grid grid-cols-[minmax(0,1fr)_6rem] bg-background px-3 py-2 text-xs font-semibold text-muted-foreground"><span>Member</span><span>Role</span></div>
              <div className="flex items-center justify-between gap-3 border-t border-border px-3 py-4">
                <div className="flex min-w-0 items-center gap-2.5"><span className="flex size-8 items-center justify-center rounded-full bg-muted"><Users className="size-4 text-muted-foreground" /></span><div><p className="text-sm font-medium text-foreground">Project owner</p><p className="text-xs text-muted-foreground">Current account</p></div></div>
                <span className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground">Owner</span>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Team invitations and role changes are not available through the current project API.</p>
          </SettingCard>
          <SettingCard icon={KeyRound} title="API Key" description="Credential prefix associated with this project.">
            <div className="flex min-w-0 items-center gap-2 rounded-xl border border-border bg-background p-3"><code className="min-w-0 flex-1 truncate text-xs text-foreground">{apiKeyPrefix || "Not available"}</code><span className="shrink-0 rounded-md bg-muted px-2 py-1 text-[10px] font-medium text-muted-foreground">PREFIX</span></div>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">The full secret is only shown once when created. Keep it in server-side environment variables.</p>
          </SettingCard>
          <SettingCard icon={Activity} title="Monitoring" description="Monitoring defaults are configured per endpoint.">
            <ReadonlyRow label="Endpoints" value={String(endpoints.length)} />
            <ReadonlyRow label="Check interval" value="Configured per endpoint" />
            <ReadonlyRow label="Request timeout" value="Configured per endpoint" />
          </SettingCard>
        </div>}

        {activeTab === "access" && <div className="grid gap-4 xl:grid-cols-2">
          <SettingCard icon={ShieldCheck} title="Project ownership" description="Ownership information available for this project.">
            <ReadonlyRow label="Project owner" value="Current authenticated account" />
            <ReadonlyRow label="Project ID" value={projectId} copy />
            <p className="mt-3 text-xs text-muted-foreground">Team invitations and granular roles require a project-members API.</p>
          </SettingCard>
          <SettingCard icon={LockKeyhole} title="Access policy" description="Project authentication and membership.">
            <ReadonlyRow label="API authentication" value="Project API key" />
            <ReadonlyRow label="Member roles" value="Not configured" />
          </SettingCard>
        </div>}

        {activeTab === "endpoints" && <SettingCard icon={Globe2} title="Monitored Endpoints" description="Endpoint URLs and monitoring settings attached to this project.">
          {endpoints.length ? <div className="divide-y divide-border rounded-xl border border-border">{endpoints.map((endpoint) => <div key={endpoint._id} className="flex flex-wrap items-center justify-between gap-3 p-3"><div className="min-w-0"><p className="text-sm font-medium text-foreground">{endpoint.name}</p><p className="mt-1 break-all text-xs text-muted-foreground">{endpoint.method} · {endpoint.url}</p></div><div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><span className="rounded-md bg-muted px-2 py-1">{endpoint.intervalMs / 1000}s interval</span><span className="rounded-md bg-muted px-2 py-1">{endpoint.timeoutMs / 1000}s timeout</span><span className={`rounded-md px-2 py-1 ${endpoint.enabled ? "bg-emerald-500/10 text-emerald-500" : "bg-muted"}`}>{endpoint.enabled ? "Enabled" : "Disabled"}</span></div></div>)}</div> : <div className="rounded-xl border border-dashed border-border px-4 py-10 text-center"><Globe2 className="mx-auto size-6 text-muted-foreground" /><p className="mt-2 text-sm font-medium text-foreground">No endpoints configured</p><p className="mt-1 text-xs text-muted-foreground">Add endpoints from the Endpoints section.</p></div>}
        </SettingCard>}

        {activeTab === "api" && <div className="grid gap-4 xl:grid-cols-2">
          <SettingCard icon={KeyRound} title="Project API Key" description="API key metadata available to this dashboard.">
            <ReadonlyRow label="Key prefix" value={apiKeyPrefix || "Not available"} copy={Boolean(apiKeyPrefix)} />
            <p className="mt-3 text-xs leading-5 text-muted-foreground">The full API key cannot be retrieved after creation. Use your secure environment configuration.</p>
          </SettingCard>
          <SettingCard icon={Fingerprint} title="Project Identifier" description="Reference this project in API requests."><ReadonlyRow label="Project ID" value={projectId} copy /></SettingCard>
        </div>}

        {activeTab === "integrations" && <div className="grid gap-4 xl:grid-cols-2">
          <SettingCard icon={Webhook} title="Webhook Integrations" description="Send incident events to external services."><div className="rounded-xl border border-dashed border-border p-4"><p className="text-sm font-medium text-foreground">No webhooks connected</p><p className="mt-1 text-xs text-muted-foreground">Webhook delivery is not configured for this project.</p></div></SettingCard>
          <SettingCard icon={Link2} title="Connected Services" description="External integrations for incident workflows."><div className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">No connected services are currently available.</div></SettingCard>
        </div>}

        {activeTab === "notifications" && <div className="grid gap-4 xl:grid-cols-2">
          <SettingCard icon={Bell} title="Incident Notifications" description="Notification delivery configuration."><div className="rounded-xl border border-dashed border-border p-4"><p className="text-sm font-medium text-foreground">No notification channels configured</p><p className="mt-1 text-xs text-muted-foreground">Email, chat, and webhook channels can be added when delivery integrations are connected.</p></div></SettingCard>
          <SettingCard icon={Info} title="Monitoring Signals" description="Events generated from endpoint checks."><ReadonlyRow label="Endpoints" value={String(endpoints.length)} /><ReadonlyRow label="Incident source" value="Endpoint health checks" /></SettingCard>
        </div>}

        {activeTab === "advanced" && <div className="grid gap-4 xl:grid-cols-2">
          <SettingCard icon={Activity} title="Monitoring Configuration" description="Operational settings are managed at endpoint level."><ReadonlyRow label="Configured endpoints" value={String(endpoints.length)} /><ReadonlyRow label="Interval source" value="Per endpoint" /><ReadonlyRow label="Timeout source" value="Per endpoint" /></SettingCard>
          <SettingCard icon={LockKeyhole} title="Project Lifecycle" description="Project identity and lifecycle information."><ReadonlyRow label="Project ID" value={projectId} copy /><ReadonlyRow label="Created" value={createdAt ? new Date(createdAt).toLocaleString() : "Not available"} /><p className="mt-3 text-xs text-muted-foreground">Project deletion is not exposed here until a confirmed delete workflow is available.</p></SettingCard>
        </div>}
      </div>
    </section>
  );
}
