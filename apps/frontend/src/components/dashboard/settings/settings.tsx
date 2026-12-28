"use client";
import { useState } from "react";
import SettingsSidebar, { type SettingsTab } from "./sidebar";
import GeneralTab from "./tabs/general";
import IntegrationTab from "./tabs/integration";
import MembersTab from "./tabs/members";
import NotificationTab from "./tabs/notification";
import SecurityTab from "./tabs/security";
import type { MonitoredEndpoint } from "../endpoint/EndpointManager";
interface ProjectSettingsProps { projectId: string; projectName: string; projectDescription?: string; endpoints: MonitoredEndpoint[]; apiKeyPrefix?: string; createdAt?: string; }
const sections: Record<SettingsTab, [string, string]> = {
  general: ["General Settings", "Update your project details and core configuration."],
  integration: ["Integrations", "Review the services connected to this project."],
  members: ["Access & Members", "Manage project access and member permissions."],
  notification: ["Notifications", "Configure how project alerts should be delivered."],
  security: ["Security & API", "Review project credentials and security information."],
};
export default function ProjectSettings(props: ProjectSettingsProps) {
  const [active, setActive] = useState<SettingsTab>("general");
  const [title, description] = sections[active];
  return <section className="flex min-h-0 flex-1 flex-col gap-4 pb-2 lg:flex-row lg:gap-6"><div className="shrink-0 lg:w-[19rem]"><SettingsSidebar active={active} onChange={setActive} /></div><div className="min-w-0 flex-1"><header className="mb-5 px-1"><h2 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h2><p className="mt-1.5 text-sm text-muted-foreground">{description}</p></header>{active === "general" && <GeneralTab projectId={props.projectId} projectName={props.projectName} projectDescription={props.projectDescription} createdAt={props.createdAt} />}{active === "integration" && <IntegrationTab endpoints={props.endpoints} />}{active === "members" && <MembersTab />}{active === "notification" && <NotificationTab />}{active === "security" && <SecurityTab projectId={props.projectId} apiKeyPrefix={props.apiKeyPrefix} />}</div></section>;
}
