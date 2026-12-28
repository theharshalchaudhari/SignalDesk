"use client";

import { ArrowUpRight } from "lucide-react";
import type { OverviewIncident } from "../overview_types";

export default function IncidentStatistics({ incidents }: { incidents: OverviewIncident[] }) {
  const resolved = incidents.filter((incident) => incident.resolved).length;
  const active = incidents.length - resolved;
  const total = incidents.length;
  const resolvedPercent = total ? Math.round((resolved / total) * 100) : 0;
  const activePercent = total ? 100 - resolvedPercent : 0;

  return (
    <article className="rounded-[22px] border border-[#37363e] bg-[#232229] p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-white">Statistics</h2>
        <span aria-label="Incident statistics" className="flex size-8 items-center justify-center rounded-full border border-white/15 text-white/70">
          <ArrowUpRight size={15} />
        </span>
      </div>
      <div className="relative mx-auto mt-3 h-[205px] max-w-[280px]">
        <div className="absolute left-[8%] top-[25px] z-10 flex size-[138px] flex-col items-center justify-center rounded-full bg-[#e93283] text-white">
          <span className="text-[34px] font-light leading-none">{activePercent}%</span>
          <span className="mt-1 text-[11px]">Unresolved</span>
          <span className="text-[9px] text-white/75">{active} incidents</span>
        </div>
        <div className="absolute right-[9%] top-[7px] flex size-[83px] flex-col items-center justify-center rounded-full border border-white/10 bg-[repeating-linear-gradient(135deg,#4c4957_0px,#4c4957_3px,#595664_3px,#595664_5px)] text-white/80">
          <span className="text-xl font-light leading-none">{resolvedPercent}%</span>
          <span className="mt-1 text-[9px]">Resolved</span>
        </div>
        <div className="absolute bottom-0 right-[4%] flex size-[91px] flex-col items-center justify-center rounded-full bg-[#4546f5] text-white">
          <span className="text-[25px] font-light leading-none">{total}</span>
          <span className="mt-1 text-[10px]">Total</span>
        </div>
      </div>
    </article>
  );
}
