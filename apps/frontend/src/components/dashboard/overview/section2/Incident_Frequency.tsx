"use client";

import { useMemo, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { OverviewIncident } from "../overview_types";

const ranges = ["12 months", "30 days", "1 week"] as const;
type Range = (typeof ranges)[number];

function formatDate(value: string, range: Range) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", ...(range === "12 months" ? { year: "2-digit" } : {}) }).format(date);
}

export default function IncidentFrequency({ incidents }: { incidents: OverviewIncident[] }) {
  const [range, setRange] = useState<Range>("12 months");
  const chartData = useMemo(() => {
    const days = range === "12 months" ? 365 : range === "30 days" ? 30 : 7;
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    const start = new Date(end);
    start.setDate(start.getDate() - days + 1);
    start.setHours(0, 0, 0, 0);
    const buckets = new Map<string, { date: string; incidents: number; resolvedIncidents: number }>();
    for (const incident of incidents) {
      const created = new Date(incident.startedAt);
      if (!Number.isFinite(created.getTime()) || created < start || created > end) continue;
      const key = new Date(created.getFullYear(), created.getMonth(), created.getDate()).toISOString();
      const bucket = buckets.get(key) ?? { date: key, incidents: 0, resolvedIncidents: 0 };
      bucket.incidents += 1;
      buckets.set(key, bucket);
      if (incident.resolved && incident.resolvedAt) {
        const recovered = new Date(incident.resolvedAt);
        if (recovered >= start && recovered <= end) {
          const recoveryKey = new Date(recovered.getFullYear(), recovered.getMonth(), recovered.getDate()).toISOString();
          const recoveryBucket = buckets.get(recoveryKey) ?? { date: recoveryKey, incidents: 0, resolvedIncidents: 0 };
          recoveryBucket.resolvedIncidents += 1;
          buckets.set(recoveryKey, recoveryBucket);
        }
      }
    }
    return [...buckets.values()].sort((a, b) => a.date.localeCompare(b.date));
  }, [incidents, range]);

  const maxValue = Math.max(0, ...chartData.flatMap((item) => [item.incidents, item.resolvedIncidents]));
  const yAxisMax = Math.max(5, Math.ceil(maxValue / 5) * 5);
  const yAxisTicks = Array.from({ length: 6 }, (_, index) => (yAxisMax / 5) * index);

  return (
    <article className="dark flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card px-4 py-3">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-card-foreground">Incident frequency</h2>
        <div role="group" aria-label="Incident frequency range" className="flex shrink-0 items-center gap-0.5 rounded-lg border border-border bg-background p-1">
          {ranges.map((item) => {
            const active = range === item;
            return <button key={item} type="button" aria-pressed={active} onClick={() => setRange(item)} className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 ${active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>{item}</button>;
          })}
        </div>
      </div>
      <div className="relative mt-4 min-h-0 flex-1">
        {chartData.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 5" vertical={false} />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickMargin={12} minTickGap={28} tickFormatter={(value) => formatDate(String(value), range)} />
              <YAxis domain={[0, yAxisMax]} ticks={yAxisTicks} axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickMargin={8} allowDecimals={false} width={38} />
              <Tooltip cursor={{ stroke: "var(--border)", strokeDasharray: "4 4" }} contentStyle={{ backgroundColor: "var(--popover)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--popover-foreground)", fontSize: "12px", padding: "10px 12px" }} labelStyle={{ color: "var(--popover-foreground)", fontWeight: 600, marginBottom: 6 }} labelFormatter={(value) => formatDate(String(value), range)} formatter={(value, name) => [Number(value ?? 0).toLocaleString(), name]} />
              <Line type="monotone" dataKey="incidents" name="Outages started" stroke="var(--chart-1)" strokeWidth={2.2} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }} animationDuration={350} />
              <Line type="monotone" dataKey="resolvedIncidents" name="Outages recovered" stroke="var(--chart-2)" strokeWidth={2.2} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }} animationDuration={350} />
            </LineChart>
          </ResponsiveContainer>
        ) : <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No incident data available for this period</div>}
      </div>
    </article>
  );
}
