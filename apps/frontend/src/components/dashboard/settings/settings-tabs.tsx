"use client";

import {
  Bell,
  Code2,
  Grid2X2,
  Home,
  Link2,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type ProjectSettingsTab =
  | "general"
  | "access"
  | "endpoints"
  | "api"
  | "integrations"
  | "notifications"
  | "advanced";

export const projectSettingsTabs: {
  id: ProjectSettingsTab;
  label: string;
  icon: LucideIcon;
}[] = [
  { id: "general", label: "General", icon: Home },
  { id: "access", label: "Access & Members", icon: Users },
  { id: "endpoints", label: "Endpoints", icon: Link2 },
  { id: "api", label: "API & Keys", icon: Code2 },
  { id: "integrations", label: "Integrations", icon: Grid2X2 },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "advanced", label: "Advanced", icon: SlidersHorizontal },
];
