"use client";

import React from "react";
import {
  Activity,
  ArrowRight,
  ClipboardList,
  Radio,
  ShieldAlert,
} from "lucide-react";

const WORKFLOW_STEPS = [
  {
    number: "01",
    title: "Monitor",
    description:
      "Schedule checks for registered applications and services, tracking availability and response performance.",
    icon: Activity,
  },
  {
    number: "02",
    title: "Detect",
    description:
      "Identify repeated failures or threshold violations, correlate related events, and record recovery.",
    icon: Radio,
  },
  {
    number: "03",
    title: "Investigate",
    description:
      "Review user reports alongside technical events, then prioritize and assign confirmed incidents.",
    icon: ShieldAlert,
  },
  {
    number: "04",
    title: "Resolve",
    description:
      "Track investigation notes, mitigation, activity, and resolution details through incident closure.",
    icon: ClipboardList,
  },
];

const INCIDENT_LIFECYCLE = [
  "Open",
  "Acknowledged",
  "Investigating",
  "Mitigating",
  "Resolved",
  "Closed",
];

type ReviewProps = {
  heading?: string;
  subtitle?: string;
  className?: string;
};

export function Review({
  heading = "From first signal to resolution",
  subtitle = "A structured workflow connects monitoring events and user-reported problems to incident resolution.",
  className = "",
}: ReviewProps) {
  return (
    <section
      id="workflow"
      aria-labelledby="workflow-heading"
      className={`landing-snap-section relative flex w-full flex-col justify-center overflow-x-clip py-20 sm:py-28 ${className}`}
    >
      <div className="mx-auto w-full max-w-[90%]">
        <div className="mx-auto max-w-4xl text-center">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Incident management
          </p>
          <h2
            id="workflow-heading"
            className="text-4xl font-normal tracking-tight text-foreground sm:text-6xl lg:text-7xl"
          >
            {heading}
          </h2>
          <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-xl">
            {subtitle}
          </p>
        </div>

        <ol className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {WORKFLOW_STEPS.map(({ number, title, description, icon: Icon }) => (
            <li
              key={number}
              className="flex min-h-[245px] flex-col rounded-2xl border border-border/70 bg-card/80 p-6 shadow-sm sm:p-7"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm text-muted-foreground">
                  {number}
                </span>
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
              </div>
              <h3 className="mt-7 text-2xl font-medium tracking-tight text-card-foreground">
                {title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-10 rounded-2xl border border-border/70 bg-card/60 p-5 sm:p-6">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Incident lifecycle
          </p>
          <ol className="flex flex-wrap items-center gap-x-3 gap-y-3">
            {INCIDENT_LIFECYCLE.map((status, index) => (
              <React.Fragment key={status}>
                <li className="rounded-full border border-border bg-background px-4 py-2 text-sm text-foreground">
                  {status}
                </li>
                {index < INCIDENT_LIFECYCLE.length - 1 ? (
                  <ArrowRight
                    aria-hidden="true"
                    className="hidden size-4 text-primary sm:block"
                  />
                ) : null}
              </React.Fragment>
            ))}
          </ol>
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            User reports stay in a separate review process until a team confirms
            the problem and links or escalates it to an incident.
          </p>
        </div>
      </div>
    </section>
  );
}

export default Review;
