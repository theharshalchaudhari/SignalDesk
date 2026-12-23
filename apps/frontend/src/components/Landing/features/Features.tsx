"use client";

import React, { useEffect, useRef } from "react";

import { observeNearViewport } from "@/lib/observe-near-viewport";
import { FeaturePill, type FeaturePillItem } from "./FeaturePill";

const FEATURE_PILLS: FeaturePillItem[] = [
  { label: "Service monitoring", side: "left", offsetClass: "lg:translate-x-0" },
  { label: "Health-check intervals", side: "left", offsetClass: "lg:translate-x-6" },
  { label: "Response-time tracking", side: "left", offsetClass: "lg:-translate-x-2" },
  { label: "Failure detection", side: "left", offsetClass: "lg:translate-x-8" },
  { label: "Threshold alerts", side: "left", offsetClass: "lg:translate-x-10" },
  { label: "Recovery history", side: "left", offsetClass: "lg:translate-x-16" },

  { label: "User issue reports", side: "right", offsetClass: "lg:-translate-x-6" },
  { label: "Application context", side: "right", offsetClass: "lg:-translate-x-4" },
  { label: "Report correlation", side: "right", offsetClass: "lg:-translate-x-10" },
  { label: "Severity & priority", side: "right", offsetClass: "lg:-translate-x-2" },
  { label: "Team assignment", side: "right", offsetClass: "lg:-translate-x-12" },
  { label: "Resolution timeline", side: "right", offsetClass: "lg:-translate-x-8" },
];

type FeaturesProps = {
  heading?: string;
  subtitle?: string;
  pills?: FeaturePillItem[];
  className?: string;
};

export function Features({
  heading = "Monitor, detect, and resolve",
  subtitle = "Bring service health, user reports, and incident response together.",
  pills = FEATURE_PILLS,
  className = "",
}: FeaturesProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let cancelled = false;
    let revert: (() => void) | undefined;
    const stopObserving = observeNearViewport(section, () => {
      void Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
        .then(([gsapModule, { ScrollTrigger }]) => {
          if (cancelled) return;
          const gsap = gsapModule.default;
          gsap.registerPlugin(ScrollTrigger);
          const context = gsap.context(() => {
            gsap.fromTo(
              ".features-header",
              { y: 24, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.65,
                ease: "power3.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: section,
                  start: "top 82%",
                  once: true,
                },
              },
            );

            const animateSide = (
              clusterSelector: string,
              pillSelector: string,
              dir: -1 | 1,
            ) => {
              const cluster =
                section.querySelector<HTMLElement>(clusterSelector);
              const wrappers = gsap.utils.toArray<HTMLElement>(pillSelector);
              const floats: Array<{ kill: () => void }> = [];

              if (cluster) {
                gsap.fromTo(
                  cluster,
                  { x: dir * 160, y: 36, opacity: 0.15 },
                  {
                    x: 0,
                    y: 0,
                    opacity: 1,
                    ease: "power2.out",
                    scrollTrigger: {
                      trigger: section,
                      start: "top 85%",
                      end: "center 45%",
                      scrub: 0.9,
                    },
                  },
                );
              }

              wrappers.forEach((el, i) => {
                const inner =
                  el.querySelector<HTMLElement>(".feature-pill-float");
                const tilt = dir * (i % 2 === 0 ? 11 : 6);

                const floatTween = inner
                  ? gsap.to(inner, {
                      y: i % 2 === 0 ? -5 : 5,
                      rotation: dir * (i % 2 === 0 ? -1 : 1),
                      duration: 2.8 + (i % 3) * 0.4,
                      repeat: -1,
                      yoyo: true,
                      ease: "sine.inOut",
                      paused: true,
                      delay: i * 0.15,
                    })
                  : null;

                if (floatTween) floats.push(floatTween);

                gsap.fromTo(
                  el,
                  { rotation: tilt },
                  {
                    rotation: 0,
                    ease: "power2.out",
                    scrollTrigger: {
                      trigger: section,
                      start: "top 85%",
                      end: "center 45%",
                      scrub: 0.9,
                      onUpdate: (self) => {
                        if (!floatTween) return;
                        if (self.progress > 0.92 && floatTween.paused()) {
                          floatTween.play();
                        } else if (
                          self.progress <= 0.85 &&
                          !floatTween.paused()
                        ) {
                          floatTween.pause(0);
                        }
                      },
                    },
                  },
                );
              });

              return () => floats.forEach((tween) => tween.kill());
            };

            const stopLeft = animateSide(
              ".features-cluster-left",
              ".feature-pill-left",
              -1,
            );
            const stopRight = animateSide(
              ".features-cluster-right",
              ".feature-pill-right",
              1,
            );
            return () => {
              stopLeft();
              stopRight();
            };
          }, section);
          revert = () => context.revert();
        })
        .catch((error: unknown) => {
          console.error("Unable to load feature animations.", error);
        });
    });

    return () => {
      cancelled = true;
      stopObserving();
      revert?.();
    };
  }, []);

  const leftPills = pills.filter((p) => p.side === "left");
  const rightPills = pills.filter((p) => p.side === "right");

  return (
    <section
      id="features"
      ref={sectionRef}
      aria-labelledby="features-heading"
      className={`landing-snap-section relative w-full overflow-x-clip px-4 py-20 sm:px-8 lg:pt-40 ${className}`}
    >
      <div className="mx-auto max-w-[90%]">
        <div className="features-header mx-auto max-w-4xl text-center">
          <h2
            id="features-heading"
            className="text-4xl font-normal tracking-tight text-foreground sm:whitespace-nowrap sm:text-6xl lg:text-7xl"
          >
            {heading}
          </h2>
          <p className="mt-4 text-lg text-muted-foreground sm:text-2xl">
            {subtitle}
          </p>
        </div>

        <div className="mt-24 grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_minmax(180px,280px)_1fr] lg:gap-6">
          <div className="features-cluster-left flex flex-wrap justify-center gap-5 will-change-transform lg:justify-start">
            {leftPills.map((pill, idx) => (
              <FeaturePill
                key={pill.label}
                label={pill.label}
                side={pill.side}
                index={idx}
                offsetClass={pill.offsetClass}
              />
            ))}
          </div>

          <div
            role="group"
            aria-label="Monitoring and incident workflow preview"
            className="hidden min-h-[300px] flex-col items-center justify-center lg:flex"
          >
            <div className="w-full max-w-[260px] rounded-3xl border border-border bg-card p-5 shadow-xl">
              <div className="flex items-center gap-3 border-b border-border pb-4">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <span className="size-3 rounded-full bg-primary" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-card-foreground">
                    SignalDesk workflow
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    One view from signal to resolution
                  </p>
                </div>
              </div>
              <div className="mt-4 space-y-3">
                {[
                  "Scheduled health checks",
                  "Failure or user report detected",
                  "Incident investigated and resolved",
                ].map((step, index) => (
                  <div key={step} className="flex items-center gap-3">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                      {index + 1}
                    </span>
                    <span className="text-xs leading-5 text-card-foreground">
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="features-cluster-right flex flex-wrap justify-center gap-5 will-change-transform lg:justify-end">
            {rightPills.map((pill, idx) => (
              <FeaturePill
                key={pill.label}
                label={pill.label}
                side={pill.side}
                index={idx}
                offsetClass={pill.offsetClass}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Features;