"use client";

import {
  ArrowDownWideNarrow,
  ArrowUpRight,
  CalendarDays,
  MessageSquareText,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import type { DashboardTab } from "./dashboard_header";
import { useAuthSession } from "@/components/auth/AuthProvider";

const incidents = [
  {
    id: "INC-0241",
    status: "Investigating",
    time: "12m",
    title: "Elevated API response times",
    description: "Latency increased across the public API.",
    owner: "Alex Morgan",
    initials: "AM",
    tone: "bg-[#7054d9]",
  },
  {
    id: "INC-0238",
    status: "Triage",
    time: "28m",
    title: "Background jobs delayed",
    description: "Several queued jobs are taking longer than usual.",
    owner: "Jamie Chen",
    initials: "JC",
    tone: "bg-[#a34c94]",
  },
];

function ActiveIncidents() {
  return (
    <article className="rounded-[22px] border border-[#37363e] bg-[#232229] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-white">Active incidents</h2>
        <div className="flex items-center gap-2">
          {["Newest", "All"].map((item) => (
            <button
              key={item}
              type="button"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-2 text-[10px] text-white/70 hover:bg-white/5"
            >
              {item}
              <ArrowDownWideNarrow size={12} />
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {incidents.map((incident) => (
          <div
            key={incident.id}
            className="rounded-[17px] border border-white/[0.06] bg-[#2b2932] p-3"
          >
            <div className="flex items-start justify-between gap-3">
              <span
                className={`rounded-full px-3 py-1.5 text-[10px] text-white ${
                  incident.status === "Investigating"
                    ? "bg-[#4940ef]"
                    : "bg-white text-[#272630]"
                }`}
              >
                {incident.status}
              </span>
              <span className="text-right text-[9px] leading-4 text-white/50">
                {incident.id}
                <br />
                {incident.time} ago
              </span>
            </div>
            <h3 className="mt-3 text-[12px] font-medium text-white">
              {incident.title}
            </h3>
            <p className="mt-1 min-h-8 text-[10px] leading-4 text-white/55">
              {incident.description}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <span
                className={`flex size-7 items-center justify-center rounded-full text-[9px] font-semibold text-white ${incident.tone}`}
              >
                {incident.initials}
              </span>
              <div>
                <p className="text-[10px] text-white/85">{incident.owner}</p>
                <p className="text-[9px] text-white/40">Incident responder</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}

function IncidentStatistics() {
  return (
    <article className="rounded-[22px] border border-[#37363e] bg-[#232229] p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-white">Statistics</h2>
        <button
          type="button"
          aria-label="View incident statistics"
          className="flex size-8 items-center justify-center rounded-full border border-white/15 text-white/70 hover:bg-white/5"
        >
          <ArrowUpRight size={15} />
        </button>
      </div>
      <div className="relative mx-auto mt-3 h-[205px] max-w-[280px]">
        <div className="absolute left-[8%] top-[25px] z-10 flex size-[138px] flex-col items-center justify-center rounded-full bg-[#e93283] text-white">
          <span className="text-[34px] font-light leading-none">64%</span>
          <span className="mt-1 text-[11px]">Investigating</span>
        </div>
        <div className="absolute right-[9%] top-[7px] flex size-[83px] flex-col items-center justify-center rounded-full border border-white/10 bg-[repeating-linear-gradient(135deg,#4c4957_0px,#4c4957_3px,#595664_3px,#595664_5px)] text-white/80">
          <span className="text-xl font-light leading-none">10%</span>
          <span className="mt-1 text-[9px]">Fixing</span>
        </div>
        <div className="absolute bottom-0 right-[4%] flex size-[91px] flex-col items-center justify-center rounded-full bg-[#4546f5] text-white">
          <span className="text-[25px] font-light leading-none">26%</span>
          <span className="mt-1 text-[10px]">Triage</span>
        </div>
      </div>
    </article>
  );
}

function AssistantPanel() {
  const { sessionUser } = useAuthSession();
  const firstName = sessionUser?.fullName.trim().split(/\s+/)[0] || "there";
  const suggestions = [
    { label: "Text assistance", icon: MessageSquareText },
    { label: "Automation", icon: WandSparkles },
    { label: "Scheduling", icon: CalendarDays },
    { label: "Smart response", icon: Sparkles },
  ];

  return (
    <article className="flex min-h-[260px] flex-col rounded-[22px] border border-[#37363e] bg-[#232229] p-4 sm:p-5">
      <h2 className="text-sm font-medium text-white">
        Hi, {firstName}
        <Sparkles
          size={15}
          className="ml-2 inline-block text-[#d9c97b]"
          aria-hidden="true"
        />
      </h2>
      <p className="mt-1 text-[15px] text-white/90">How can I help you?</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {suggestions.map(({ label, icon: Icon }) => (
          <button
            key={label}
            type="button"
            className="flex min-h-[43px] items-center gap-2 rounded-xl border border-white/[0.07] bg-[#34323c] px-3 text-left text-[10px] text-white/75 transition-colors hover:bg-[#403d49]"
          >
            <Icon size={14} className="shrink-0 text-[#d9c97b]" />
            {label}
          </button>
        ))}
      </div>
      <label className="mt-auto flex h-10 items-center gap-2 rounded-full border border-white/[0.08] bg-[#34323c] px-3">
        <input
          type="text"
          aria-label="Ask the SignalDesk assistant"
          placeholder="Ask something..."
          className="min-w-0 flex-1 bg-transparent text-[10px] text-white outline-none placeholder:text-white/45"
        />
        <Sparkles size={15} className="shrink-0 text-[#c4a4ff]" />
      </label>
    </article>
  );
}

function TeamPreview() {
  const members = [
    {
      name: "Alex Morgan",
      role: "Incident lead",
      initials: "AM",
      color: "bg-[#7054d9]",
    },
    {
      name: "Jamie Chen",
      role: "On-call engineer",
      initials: "JC",
      color: "bg-[#a34c94]",
    },
    {
      name: "Taylor Reed",
      role: "Service owner",
      initials: "TR",
      color: "bg-[#277e88]",
    },
  ];

  return (
    <article className="rounded-[22px] border border-[#37363e] bg-[#232229] p-5">
      <h2 className="text-sm font-medium text-white">Response team</h2>
      <div className="mt-4 divide-y divide-white/[0.07]">
        {members.map((member) => (
          <div key={member.name} className="flex items-center gap-3 py-3">
            <span
              className={`flex size-9 items-center justify-center rounded-full text-[10px] font-semibold text-white ${member.color}`}
            >
              {member.initials}
            </span>
            <div>
              <p className="text-xs text-white">{member.name}</p>
              <p className="mt-1 text-[10px] text-white/50">{member.role}</p>
            </div>
            <span className="ml-auto size-2 rounded-full bg-emerald-400" />
          </div>
        ))}
      </div>
    </article>
  );
}

export default function DashboardSections({
  activeTab = "overview",
}: {
  activeTab?: DashboardTab;
}) {
  if (activeTab === "incidents") {
    return (
      <section className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
        <ActiveIncidents />
        <IncidentStatistics />
      </section>
    );
  }

  if (activeTab === "teams") {
    return (
      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <TeamPreview />
        <AssistantPanel />
      </section>
    );
  }

  return (
    <section className="mt-4 grid gap-4 lg:grid-cols-[1.45fr_0.78fr_1.05fr]">
      <ActiveIncidents />
      <IncidentStatistics />
      <AssistantPanel />
    </section>
  );
}
