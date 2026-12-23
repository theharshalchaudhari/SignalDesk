"use client";

import { useEffect, useRef } from "react";
import {
  Activity,
  ArrowUpRight,
  BellRing,
  CreditCard,
  KeyRound,
  ShoppingBag,
} from "lucide-react";
import { observeNearViewport } from "@/lib/observe-near-viewport";
import { GsapButton } from "../../common/Gsapbutton";

const DEMO_SERVICES = [
  {
    name: "Payment API",
    category: "Transaction service",
    description:
      "Monitor payment endpoints for availability, slow responses, and repeated failures.",
    icon: CreditCard,
    number: "01",
  },
  {
    name: "Authentication API",
    category: "Identity service",
    description:
      "Track authentication service health and detect disruptions before they spread.",
    icon: KeyRound,
    number: "02",
  },
  {
    name: "E-commerce API",
    category: "Application service",
    description:
      "Keep storefront and order services visible from one monitoring workspace.",
    icon: ShoppingBag,
    number: "03",
  },
  {
    name: "Notification API",
    category: "Messaging service",
    description:
      "Follow notification service availability and retain a history of health checks.",
    icon: BellRing,
    number: "04",
  },
];

type CoursesProps = {
  onExploreAll?: () => void;
  className?: string;
};

export function Courses({ onExploreAll, className = "" }: CoursesProps) {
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
            gsap.from(".service-card", {
              y: 24,
              opacity: 0,
              duration: 0.65,
              stagger: 0.12,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: section,
                start: "top 80%",
                once: true,
              },
            });
          }, section);
          revert = () => context.revert();
        })
        .catch((error: unknown) => {
          console.error("Unable to load service animations.", error);
        });
    });

    return () => {
      cancelled = true;
      stopObserving();
      revert?.();
    };
  }, []);

  const explorePlatform = () => {
    if (onExploreAll) {
      onExploreAll();
      return;
    }

    document
      .getElementById("features")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="courses"
      ref={sectionRef}
      aria-labelledby="services-heading"
      className={`landing-snap-section w-full ${className}`}
    >
      <div className="mx-auto flex min-h-screen flex-col justify-center bg-black px-5 py-20 text-white shadow-2xl sm:px-10 sm:py-24">
        <div className="mx-auto w-full max-w-7xl">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                SignalDesk platform
              </p>
              <h2
                id="services-heading"
                className="text-4xl font-normal leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
              >
                One workspace for
                <br />
                application reliability
              </h2>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/70 sm:text-xl">
                Combine automated service checks and user-reported issues in a
                single incident management workflow.
              </p>
            </div>

            <GsapButton
              variant="custom"
              onClick={explorePlatform}
              className="group h-14 shrink-0 self-start px-7 text-base lg:self-auto"
            >
              <span>Explore the platform</span>
              <ArrowUpRight className="size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </GsapButton>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {DEMO_SERVICES.map(({ name, category, description, icon: Icon, number }) => (
              <article
                key={name}
                className="service-card group flex min-h-[250px] flex-col rounded-2xl border border-white/15 bg-white/[0.04] p-5 transition-colors hover:border-primary/70 hover:bg-white/[0.07] sm:p-6"
              >
                <div className="flex items-start justify-between">
                  <span className="flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    <Icon aria-hidden="true" className="size-6" />
                  </span>
                  <span className="font-mono text-xs text-white/40">
                    {number} / 04
                  </span>
                </div>
                <p className="mt-6 text-xs font-medium uppercase tracking-[0.12em] text-white/45">
                  {category}
                </p>
                <h3 className="mt-2 text-xl font-medium tracking-tight sm:text-2xl">
                  {name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/65">
                  {description}
                </p>
              </article>
            ))}
          </div>

          <p className="mt-6 flex items-center gap-2 text-sm text-white/55">
            <Activity aria-hidden="true" className="size-4 text-primary" />
            Start with four demonstration services and register more as your
            system grows.
          </p>
        </div>
      </div>
    </section>
  );
}

export default Courses;
