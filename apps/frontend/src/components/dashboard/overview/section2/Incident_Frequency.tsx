"use client";

import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MonitoredEndpoint } from "../../endpoint/EndpointManager";
import type { OverviewIncident } from "../overview_types";

const ranges = ["1 week", "30 days", "12 months"] as const;
const rangeLabels: Record<Range, string> = {
  "1 week": "Day",
  "30 days": "Week",
  "12 months": "Month",
};
type Range = (typeof ranges)[number];

type TimelinePoint = {
  timestamp: number;
  up: number;
  down: number;
  resolved: number;
};

function getRangeStart(range: Range, now: Date) {
  const start = new Date(now);
  if (range === "12 months") {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    start.setMonth(start.getMonth() - 11);
    return start;
  }
  if (range === "30 days") {
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 29);
    return start;
  }
  return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
}

function formatTick(timestamp: number, range: Range) {
  const date = new Date(timestamp);
  if (range === "12 months") {
    return new Intl.DateTimeFormat("en", { month: "short", year: "2-digit" }).format(date);
  }
  if (range === "30 days") {
    return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date);
  }
  return new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit", hour12: false }).format(date);
}

function formatTooltipTime(timestamp: number, range: Range) {
  return new Intl.DateTimeFormat("en", range === "1 week"
    ? { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }
    : { month: "short", day: "numeric", year: "numeric" }).format(new Date(timestamp));
}

export default function IncidentFrequency({
  incidents,
  endpoints,
}: {
  incidents: OverviewIncident[];
  endpoints: MonitoredEndpoint[];
}) {
  const [range, setRange] = useState<Range>("12 months");

  const chartData = useMemo(() => {
    const now = new Date();
    const start = getRangeStart(range, now);
    const startTime = start.getTime();
    const endTime = now.getTime();
    const endpointCount = endpoints.filter((endpoint) => endpoint.enabled).length;
    const events: { timestamp: number; type: "down" | "up" }[] = [];
    let activeAtStart = 0;

    for (const incident of incidents) {
      const startedAt = new Date(incident.startedAt).getTime();
      const resolvedAt = incident.resolvedAt ? new Date(incident.resolvedAt).getTime() : null;
      if (!Number.isFinite(startedAt)) continue;

      if (startedAt < startTime && (resolvedAt === null || resolvedAt >= startTime)) {
        activeAtStart += 1;
      }
      if (startedAt >= startTime && startedAt <= endTime) {
        events.push({ timestamp: startedAt, type: "down" });
      }
      if (resolvedAt !== null && Number.isFinite(resolvedAt) && resolvedAt >= startTime && resolvedAt <= endTime) {
        events.push({ timestamp: resolvedAt, type: "up" });
      }
    }

    events.sort((a, b) => a.timestamp - b.timestamp);
    let down = activeAtStart;
    let resolved = 0;

    if (range === "1 week") {
      const points: TimelinePoint[] = [{
        timestamp: startTime,
        up: Math.max(0, endpointCount - down),
        down,
        resolved,
      }];

      for (const event of events) {
        if (event.type === "down") down += 1;
        else {
          down = Math.max(0, down - 1);
          resolved += 1;
        }
        const previous = points[points.length - 1];
        if (previous.timestamp === event.timestamp) {
          previous.up = Math.max(0, endpointCount - down);
          previous.down = down;
          previous.resolved = resolved;
        } else {
          points.push({
            timestamp: event.timestamp,
            up: Math.max(0, endpointCount - down),
            down,
            resolved,
          });
        }
      }

      points.push({
        timestamp: endTime,
        up: Math.max(0, endpointCount - down),
        down,
        resolved,
      });
      return points;
    }

    const bucketCount = range === "12 months" ? 12 : 30;
    const points: TimelinePoint[] = [];

    for (let index = 0; index < bucketCount; index += 1) {
      const bucketStart = new Date(start);
      if (range === "12 months") bucketStart.setMonth(start.getMonth() + index);
      else bucketStart.setDate(start.getDate() + index);

      const bucketEnd = new Date(bucketStart);
      if (range === "12 months") {
        bucketEnd.setMonth(bucketEnd.getMonth() + 1);
        bucketEnd.setMilliseconds(-1);
      } else {
        bucketEnd.setDate(bucketEnd.getDate() + 1);
        bucketEnd.setMilliseconds(-1);
      }

      for (const event of events) {
        if (event.timestamp < bucketStart.getTime() || event.timestamp > Math.min(bucketEnd.getTime(), endTime)) continue;
        if (event.type === "down") down += 1;
        else {
          down = Math.max(0, down - 1);
          resolved += 1;
        }
      }

      points.push({
        timestamp: Math.min(bucketEnd.getTime(), endTime),
        up: Math.max(0, endpointCount - down),
        down,
        resolved,
      });
    }

    return points;
  }, [endpoints, incidents, range]);

  const maximum = Math.max(1, ...chartData.flatMap((point) => [point.up, point.down, point.resolved]));
  const yAxisMax = Math.max(5, Math.ceil(maximum / 5) * 5);
  const yAxisTicks = Array.from({ length: 6 }, (_, index) => (yAxisMax / 5) * index);

  return (
    <article className="dark flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card px-4 py-3">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-card-foreground">Incident frequency</h2>
        <div role="group" aria-label="Incident frequency range" className="flex shrink-0 items-center gap-0.5 rounded-lg border border-border bg-background p-1">
          {ranges.map((item) => {
            const active = range === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setRange(item)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 ${active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
              >
                {rangeLabels[item]}
              </button>
            );
          })}
        </div>
      </div>
      <div className="relative mt-4 min-h-0 flex-1">
        {chartData.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 5" vertical={false} />
              <XAxis
                dataKey="timestamp"
                type="number"
                scale="time"
                domain={["dataMin", "dataMax"]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                tickMargin={10}
                minTickGap={range === "1 week" ? 38 : 28}
                tickFormatter={(value) => formatTick(Number(value), range)}
              />
              <YAxis
                domain={[0, yAxisMax]}
                ticks={yAxisTicks}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                tickMargin={8}
                allowDecimals={false}
                width={38}
              />
              <Tooltip
                cursor={{ stroke: "var(--border)", strokeDasharray: "4 4" }}
                contentStyle={{ backgroundColor: "var(--popover)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--popover-foreground)", fontSize: "12px", padding: "10px 12px" }}
                labelStyle={{ color: "var(--popover-foreground)", fontWeight: 600, marginBottom: 6 }}
                labelFormatter={(value) => formatTooltipTime(Number(value), range)}
                formatter={(value, name) => [Number(value ?? 0).toLocaleString(), name]}
              />
              <Line type="monotone" dataKey="up" name="Endpoints up" stroke="var(--chart-2)" strokeWidth={2.2} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }} animationDuration={450} />
              <Line type="monotone" dataKey="down" name="Endpoints down" stroke="var(--chart-1)" strokeWidth={2.2} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }} animationDuration={450} />
              <Line type="monotone" dataKey="resolved" name="Resolved outages" stroke="var(--chart-3)" strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }} animationDuration={450} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No incident data available for this period
          </div>
        )}
      </div>
    </article>
  );
}
