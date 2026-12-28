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

const ranges = ["day", "week", "year"] as const;
type Range = (typeof ranges)[number];

const rangeLabels: Record<Range, string> = {
  day: "Day",
  week: "Week",
  year: "Year",
};

type TimelinePoint = {
  label: string;
  timestamp: number;
  up: number | null;
  down: number | null;
  resolved: number | null;
};

function getBuckets(range: Range, now: Date) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);

  if (range === "day") {
    return Array.from({ length: 24 }, (_, hour) => {
      const bucketStart = new Date(start);
      bucketStart.setHours(hour);
      return {
        start: bucketStart.getTime(),
        end: bucketStart.getTime() + 60 * 60 * 1000,
        label: String(hour).padStart(2, "0") + ":00",
      };
    });
  }

  if (range === "week") {
    start.setDate(start.getDate() - start.getDay());
    return Array.from({ length: 7 }, (_, day) => {
      const bucketStart = new Date(start);
      bucketStart.setDate(start.getDate() + day);
      const bucketEnd = new Date(bucketStart);
      bucketEnd.setDate(bucketEnd.getDate() + 1);
      return {
        start: bucketStart.getTime(),
        end: bucketEnd.getTime(),
        label: new Intl.DateTimeFormat("en", { weekday: "short" }).format(bucketStart),
      };
    });
  }

  start.setMonth(0, 1);
  return Array.from({ length: 12 }, (_, month) => {
    const bucketStart = new Date(start);
    bucketStart.setMonth(month);
    const bucketEnd = new Date(start);
    bucketEnd.setMonth(month + 1);
    return {
      start: bucketStart.getTime(),
      end: bucketEnd.getTime(),
      label: new Intl.DateTimeFormat("en", { month: "short" }).format(bucketStart),
    };
  });
}

function formatTooltipTime(timestamp: number, range: Range) {
  const date = new Date(timestamp);
  if (range === "day") {
    return new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
  }
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(date);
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
    const nowTime = now.getTime();
    const endpointCount = endpoints.filter((endpoint) => endpoint.enabled).length;
    const buckets = getBuckets(range, now);
    const periodStart = buckets[0].start;
    const events: { timestamp: number; type: "down" | "up" }[] = [];
    let activeAtStart = 0;

    for (const incident of incidents) {
      const startedAt = new Date(incident.startedAt).getTime();
      const resolvedAt = incident.resolvedAt ? new Date(incident.resolvedAt).getTime() : null;
      if (!Number.isFinite(startedAt)) continue;

      if (startedAt < periodStart && (resolvedAt === null || resolvedAt >= periodStart)) {
        activeAtStart += 1;
      }
      if (startedAt >= periodStart && startedAt <= nowTime) {
        events.push({ timestamp: startedAt, type: "down" });
      }
      if (resolvedAt !== null && Number.isFinite(resolvedAt) && resolvedAt >= periodStart && resolvedAt <= nowTime) {
        events.push({ timestamp: resolvedAt, type: "up" });
      }
    }

    events.sort((a, b) => a.timestamp - b.timestamp);
    let down = activeAtStart;
    let eventIndex = 0;

    return buckets.map((bucket): TimelinePoint => {
      if (bucket.start > nowTime) {
        return { label: bucket.label, timestamp: bucket.start, up: null, down: null, resolved: null };
      }

      let recoveredInBucket = 0;
      const bucketEnd = Math.min(bucket.end, nowTime + 1);

      while (eventIndex < events.length && events[eventIndex].timestamp < bucketEnd) {
        const event = events[eventIndex];
        if (event.type === "down") {
          down += 1;
        } else {
          down = Math.max(0, down - 1);
          recoveredInBucket += 1;
        }
        eventIndex += 1;
      }

      return {
        label: bucket.label,
        timestamp: bucket.start,
        up: Math.max(0, endpointCount - down),
        down,
        resolved: recoveredInBucket,
      };
    });
  }, [endpoints, incidents, range]);

  const maximum = Math.max(1, ...chartData.flatMap((point) => [point.up ?? 0, point.down ?? 0, point.resolved ?? 0]));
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
                dataKey="label"
                type="category"
                interval={0}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                tickMargin={10}
                minTickGap={0}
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
                labelFormatter={(value, payload) => {
                  const point = payload?.[0]?.payload as TimelinePoint | undefined;
                  return point ? formatTooltipTime(point.timestamp, range) : String(value);
                }}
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
