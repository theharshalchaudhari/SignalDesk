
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

const ranges = ["12 months", "30 days", "1 week"] as const;

type Range = (typeof ranges)[number];

export interface IncidentFrequencyPoint {
  date: string;
  incidents: number;
  failedDetections: number;
  resolvedIncidents: number;
}

interface IncidentFrequencyProps {
  data?: IncidentFrequencyPoint[];
}

const rangeDays: Record<Range, number> = {
  "12 months": 365,
  "30 days": 30,
  "1 week": 7,
};

const metrics = [
  {
    key: "failedDetections",
    label: "Failed detections",
    color: "var(--chart-5)",
  },
  {
    key: "incidents",
    label: "Incidents",
    color: "var(--chart-1)",
  },
  {
    key: "resolvedIncidents",
    label: "Resolved",
    color: "var(--chart-4)",
  },
] as const;

const generateDemoData = (): IncidentFrequencyPoint[] => {
  const records: IncidentFrequencyPoint[] = [];
  const today = new Date();

  today.setHours(0, 0, 0, 0);

  for (let index = 499; index >= 0; index--) {
    const date = new Date(today);
    date.setDate(today.getDate() - index);

    const incidents = Math.max(
      2,
      Math.round(
        18 +
          Math.sin(index * 0.17) * 9 +
          Math.cos(index * 0.08) * 6 +
          Math.sin(index * 0.035) * 8 +
          (index % 7) * 1.5,
      ),
    );

    const failedDetections = Math.max(
      0,
      Math.round(incidents * (0.2 + ((index * 7) % 15) / 100)),
    );

    const resolvedIncidents = Math.max(
      0,
      Math.round(incidents * (0.65 + ((index * 3) % 25) / 100)),
    );

    records.push({
      date: date.toISOString(),
      incidents,
      failedDetections,
      resolvedIncidents,
    });
  }

  return records;
};

const DEMO_DATA = generateDemoData();

function formatDate(value: string, range: Range) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    ...(range === "12 months" ? { year: "2-digit" } : {}),
  }).format(date);
}

export default function IncidentFrequency({
  data,
}: IncidentFrequencyProps) {
  const [range, setRange] = useState<Range>("12 months");

  const chartSource = data?.length ? data : DEMO_DATA;

  const chartData = useMemo(() => {
    const now = new Date();
    const startDate = new Date(now);

    startDate.setDate(now.getDate() - rangeDays[range]);
    startDate.setHours(0, 0, 0, 0);

    return chartSource
      .filter((item) => {
        const timestamp = new Date(item.date).getTime();

        return (
          Number.isFinite(timestamp) &&
          timestamp >= startDate.getTime() &&
          timestamp <= now.getTime()
        );
      })
      .sort(
        (a, b) =>
          new Date(a.date).getTime() - new Date(b.date).getTime(),
      );
  }, [chartSource, range]);

  const maxValue = Math.max(
    0,
    ...chartData.flatMap((item) => [
      item.incidents,
      item.failedDetections,
      item.resolvedIncidents,
    ]),
  );

  const yAxisMax = Math.max(5, Math.ceil(maxValue / 5) * 5);

  const yAxisTicks = Array.from(
    { length: 6 },
    (_, index) => (yAxisMax / 5) * index,
  );

  return (
    <article className="dark flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card py-3 px-4">
      {/* Header */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-card-foreground">
            Incident frequency
          </h2>
        </div>

        {/* Date range filters */}
        <div
          role="group"
          aria-label="Incident frequency range"
          className="flex shrink-0 items-center gap-0.5 rounded-lg border border-border bg-background p-1"
        >
          {ranges.map((item) => {
            const active = range === item;

            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setRange(item)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 ${
                  active
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chart */}
      <div className="relative mt-4 min-h-0 flex-1">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{
                top: 8,
                right: 8,
                left: 0,
                bottom: 0,
              }}
            >
              <CartesianGrid
                stroke="var(--border)"
                strokeDasharray="3 5"
                vertical={false}
              />

              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "var(--muted-foreground)",
                  fontSize: 11,
                }}
                tickMargin={12}
                minTickGap={28}
                tickFormatter={(value) =>
                  formatDate(String(value), range)
                }
              />

              <YAxis
                domain={[0, yAxisMax]}
                ticks={yAxisTicks}
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "var(--muted-foreground)",
                  fontSize: 11,
                }}
                tickMargin={8}
                allowDecimals={false}
                width={38}
              />

              <Tooltip
                cursor={{
                  stroke: "var(--border)",
                  strokeDasharray: "4 4",
                }}
                contentStyle={{
                  backgroundColor: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                  color: "var(--popover-foreground)",
                  fontSize: "12px",
                  padding: "10px 12px",
                }}
                labelStyle={{
                  color: "var(--popover-foreground)",
                  fontWeight: 600,
                  marginBottom: 6,
                }}
                labelFormatter={(value) =>
                  formatDate(String(value), range)
                }
                formatter={(value, name) => [
                  Number(value ?? 0).toLocaleString(),
                  name,
                ]}
              />

              {metrics.map((metric) => (
                <Line
                  key={metric.key}
                  type="monotone"
                  dataKey={metric.key}
                  name={metric.label}
                  stroke={metric.color}
                  strokeWidth={2.2}
                  dot={false}
                  activeDot={{
                    r: 4,
                    strokeWidth: 2,
                    stroke: "var(--card)",
                  }}
                  animationDuration={350}
                  connectNulls={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No incident data available
          </div>
        )}
      </div>
    </article>
  );
}
