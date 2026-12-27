"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  CircleAlert,
} from "lucide-react";
import { useAuthSession } from "@/components/auth/AuthProvider";

const usage = [
  { label: "On-call shifts", value: 20, color: "bg-primary" },
  { label: "Status pages", value: 25, color: "bg-foreground" },
  { label: "Alerts used", value: 40, color: "bg-muted-foreground" },
  { label: "Reports", value: 15, color: "bg-muted-foreground/50" },
];

const highlights = [
  { value: "38", label: "Critical issues", change: "+12%", positive: true },
  { value: "26", label: "Days spent", change: "+24%", positive: true },
  { value: "103", label: "Overnight work", change: "-64%", positive: false },
];

interface DashboardIntroProps {
  projectName: string;
  projectDescription?: string;
}

export default function DashboardIntro({
  projectName,
  projectDescription,
}: DashboardIntroProps) {

  return (
    <section className="mt-1 grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-end">
      <div>
        <h1 className="text-3xl font-normal leading-tight tracking-tight text-foreground sm:text-4xl">
          {projectName}
        </h1>
        {projectDescription && (
          <p className="mt-1 text-sm text-muted-foreground">
            {projectDescription}
          </p>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-2">
          {usage.map((item) => (
            <div key={item.label}>
              <div className="mb-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>{item.label}</span>
                <span>{item.value}%</span>
              </div>
              <div
                className="h-8 overflow-hidden rounded-full bg-muted"
                role="meter"
                aria-label={item.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={item.value}
              >
                <div
                  className={`h-full rounded-full ${item.color}`}
                  style={{ width: `${item.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-5 lg:pl-2">
        {highlights.map((item, index) => {
          const TrendIcon = item.positive ? ArrowUpRight : ArrowDownRight;

          return (
            <div key={item.label} className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={`flex size-5 shrink-0 items-center justify-center rounded-full ${
                    item.positive
                      ? "bg-primary text-primary-foreground"
                      : "bg-destructive text-destructive-foreground"
                  }`}
                >
                  {index === 0 ? (
                    <CircleAlert size={12} />
                  ) : (
                    <TrendIcon size={12} strokeWidth={2.5} />
                  )}
                </span>
                <span className="text-xs font-medium text-foreground">
                  {item.change}
                </span>
              </div>
              <p className="mt-1 text-3xl font-light leading-none tracking-tight text-foreground sm:text-4xl">
                {item.value}
              </p>
              <p className="mt-1 text-xs leading-4 text-muted-foreground">
                {item.label}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
