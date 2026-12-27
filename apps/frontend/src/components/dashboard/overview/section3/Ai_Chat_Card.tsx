
"use client";
import {
  CalendarDays,
  MessageSquareText,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { useAuthSession } from "@/components/auth/AuthProvider";


export default function AssistantPanel() {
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