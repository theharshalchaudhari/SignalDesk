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
    id: "batches-flexibility",
    question: "How do flexible batches and live doubt support work?",
    paragraphs: [
      "Morning, evening, and weekend slots are available so you can balance college, office shifts, or exam prep without falling behind.",
      "Every Session includes recorded lecture access, structured notes, and direct trainer follow-ups.",
    ],
  },
  {
    id: "courses-offered",
    question: "Which courses and tracks can I enroll in at Livesignaldesk?",
    paragraphs: [
      "We cover practical Web Development, Python, Java, C/C++, AI & Data fundamentals, MS-CIT, Tally Prime with GST, MS Office, DTP, and English/Marathi typing.",
      "You can start with a single skill track or combine modules depending on your career or business goals.",
    ],
  },
  {
    id: "certificates-exams",
    question: "Do I get recognized certificates and mock tests?",
    paragraphs: [
      "Yes. Tracks include hands-on assignments, timed mock tests, and completion certificates—plus government-approved MS-CIT guidance where applicable.",
    ],
  },
  {
    id: "schools-partnerships",
    question: "Can schools and colleges partner with Livesignaldesk?",
    paragraphs: [
      "Yes. We run lab-backed cohorts, typing readiness programs, and faculty-aligned workshops for schools and campuses across Maharashtra and beyond.",
      "Use the For Schools or Contact Us links in the header to request a syllabus deck and demo schedule.",
    ],
  },
  {
    id: "payments-demo",
    question: "Can I book a free demo class before paying?",
    paragraphs: [
      "Yes. Book a demo session first to meet the trainers and inspect the project workflow, then complete enrollment through our supported payment channels.",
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
  heading = "Got questions?",
  subtitle = "We've got answers!",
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
      className={`landing-snap-section relative w-full overflow-x-clip py-20 sm:pt-40 ${className}`}
    >
      <div className="mx-auto max-w-[90%] px-2 sm:px-4">
        <div className="mx-auto flex w-fit max-w-full flex-col items-center text-center">
          <h2
            id="faq-heading"
            className="text-4xl font-normal tracking-tight text-foreground sm:whitespace-nowrap sm:text-6xl lg:text-7xl"
          >
            {heading}
          </h2>
          <p className="mt-2 text-4xl font-normal tracking-tight text-foreground sm:text-6xl lg:text-7xl">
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
                    ? "h-[248px] border-primary/75 bg-card shadow-[0_12px_35px_-12px_rgba(59,91,255,0.38)] sm:h-[228px]"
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
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                      isOpen
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border/60 bg-background/60 text-foreground/80"
                    }`}
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </span>
                </button>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`h-[172px] overflow-y-auto border-t border-border/30 px-6 pt-4 pb-5 text-sm leading-relaxed text-muted-foreground transition-opacity duration-200 sm:h-[144px] sm:px-8 sm:text-base ${
                    isOpen ? "opacity-100" : "pointer-events-none opacity-0"
                  }`}
                >
                  <div className="space-y-2.5">
                    {item.paragraphs.map((text, idx) => (
                      <p key={idx}>{text}</p>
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