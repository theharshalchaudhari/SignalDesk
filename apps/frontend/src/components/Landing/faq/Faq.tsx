"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

export type FaqItem = {
  id: string;
  question: string;
  paragraphs: string[];
};

const DEFAULT_FAQS: FaqItem[] = [
  {
    id: "what-is-signaldesk",
    question: "What is SignalDesk?",
    paragraphs: [
      "SignalDesk is a centralized application monitoring and incident management platform. It brings automated service checks and user-reported issues into one workspace.",
      "Teams can review service health, investigate problems, and track incidents through resolution.",
    ],
  },
  {
    id: "service-monitoring",
    question: "How will application and service monitoring work?",
    paragraphs: [
      "Teams register applications and services, then configure a health-check endpoint and monitoring interval. Checks evaluate availability and response performance and build a history for each service.",
      "Repeated failures or configured performance thresholds can trigger alerts and incident creation.",
    ],
  },
  {
    id: "incident-detection",
    question: "How does SignalDesk detect and manage incidents?",
    paragraphs: [
      "Repeated service failures and monitoring threshold violations can create incidents. Related failures are correlated to reduce duplicate incidents, and recovery events are recorded when a service becomes healthy again.",
      "Teams can assign severity and priority, add investigation notes, and follow incident activity through closure.",
    ],
  },
  {
    id: "user-reports",
    question: "How are user-reported issues handled?",
    paragraphs: [
      "An embeddable issue-reporting interface lets users submit a description and useful context, including the affected application and page URL.",
      "Reports are reviewed separately from confirmed incidents. Teams can associate related reports with an incident or escalate a verified problem.",
    ],
  },
  {
    id: "incident-lifecycle",
    question: "What is the incident lifecycle?",
    paragraphs: [
      "Incidents follow a structured lifecycle: Open, Acknowledged, Investigating, Mitigating, Resolved, and Closed.",
      "The activity timeline records investigation, mitigation, and resolution details so teams can understand how an issue was handled.",
    ],
  },
  {
    id: "initial-demo-services",
    question: "Which services are included in the initial demonstration?",
    paragraphs: [
      "The initial demonstration focuses on a Payment API, Authentication API, E-commerce API, and Notification API.",
      "These are starting examples, not a platform limit. The registration system is intended to support additional services without changes to the core monitoring architecture.",
    ],
  },
  {
    id: "project-status",
    question: "What is the current project status?",
    paragraphs: [
      "SignalDesk is in initial development. The current focus is the monitoring workflow, user-reported issue collection, and centralized incident management.",
    ],
  },
];

type FaqProps = {
  heading?: string;
  subtitle?: string;
  items?: FaqItem[];
  defaultOpenId?: string;
  className?: string;
};

export function Faq({
  heading = "Frequently asked questions",
  subtitle = "About SignalDesk",
  items = DEFAULT_FAQS,
  defaultOpenId = DEFAULT_FAQS[0]?.id ?? "",
  className = "",
}: FaqProps) {
  const [openId, setOpenId] = useState<string>(defaultOpenId);

  const selectItem = (id: string) => {
    setOpenId(id);
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className={`landing-snap-section relative w-full overflow-x-clip py-20 sm:py-28 ${className}`}
    >
      <div className="mx-auto max-w-[90%] px-2 sm:px-4">
        <div className="mx-auto flex w-fit max-w-full flex-col items-center text-center">
          <h2
            id="faq-heading"
            className="text-4xl font-normal tracking-tight text-foreground sm:text-6xl lg:text-7xl"
          >
            {heading}
          </h2>
          <p className="mt-3 text-2xl font-normal tracking-tight text-primary sm:text-4xl lg:text-5xl">
            {subtitle}
          </p>
        </div>

        <div className="mx-auto mt-12 flex w-full max-w-6xl flex-col gap-4 sm:mt-14">
          {items.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-trigger-${item.id}`;

            return (
              <div
                key={item.id}
                onMouseEnter={() => selectItem(item.id)}
                onFocusCapture={() => selectItem(item.id)}
                className={`overflow-hidden rounded-2xl border transition-[height,border-color,box-shadow,background-color] duration-300 ease-out ${
                  isOpen
                    ? "h-[248px] border-primary/75 bg-card shadow-lg sm:h-[228px]"
                    : "h-[76px] border-border/50 bg-card/85 hover:border-primary/45 sm:h-[84px]"
                }`}
              >
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => selectItem(item.id)}
                  className="flex h-[76px] w-full items-center justify-between gap-4 px-6 text-left text-base font-medium text-card-foreground transition-colors sm:h-[84px] sm:px-8 sm:text-lg"
                >
                  <span className="truncate">{item.question}</span>
                  <span
                    aria-hidden="true"
                    className={`flex size-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                      isOpen
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border/60 bg-background/60 text-foreground/80"
                    }`}
                  >
                    <ChevronDown
                      className={`size-4 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </span>
                </button>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`h-[172px] overflow-y-auto border-t border-border/30 px-6 pb-5 pt-4 text-sm leading-relaxed text-muted-foreground transition-opacity duration-200 sm:h-[144px] sm:px-8 sm:text-base ${
                    isOpen ? "opacity-100" : "pointer-events-none opacity-0"
                  }`}
                >
                  <div className="space-y-2.5">
                    {item.paragraphs.map((text) => (
                      <p key={text}>{text}</p>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Faq;
