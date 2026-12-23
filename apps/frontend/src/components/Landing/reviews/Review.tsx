"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

import { observeNearViewport } from "@/lib/observe-near-viewport";
import { ReviewCard, type ReviewItem } from "./ReviewCard";

const DEMO_REVIEWS: ReviewItem[] = [
  {
    id: "rev-1",
    author: "Rohan Deshmukh",
    role: "Full-Stack Batch",
    source: "Google Reviews",
    quote:
      "The live projects and mentor reviews pushed me past tutorial hell in weeks. Every doubt got resolved on the same call.",
    rating: 5,
  },
  {
    id: "rev-2",
    author: "Sneha Kulkarni",
    role: "Tally Prime & GST",
    source: "Trustpilot",
    quote:
      "Practical billing, return filing, and mock exams made my transition into accounting roles straightforward.",
    rating: 5,
  },
  {
    id: "rev-3",
    author: "Aditya Sawant",
    role: "AI & Data Track",
    source: "Learner Survey",
    quote:
      "Structured assignments, clean notes, and recorded lectures meant I could keep up even during college exams.",
    rating: 5,
  },
  {
    id: "rev-4",
    author: "Pooja Nair",
    role: "English & Marathi Typing",
    source: "Google Reviews",
    quote:
      "Speed drills and accuracy feedback helped me clear my exam typing target ahead of schedule.",
    rating: 5,
  },
  {
    id: "rev-5",
    author: "Karan Joshi",
    role: "Web Dev Cohort",
    source: "Alumni Portal",
    quote:
      "Building real apps with code walkthroughs gave me portfolio work I actually felt confident showing in interviews.",
    rating: 5,
  },
  {
    id: "rev-6",
    author: "Meera Patil",
    role: "Commerce & Excel",
    source: "Trustpilot",
    quote:
      "Flexible batches and personal attention from trainers made a huge difference compared to recorded-only platforms.",
    rating: 5,
  },
  {
    id: "rev-7",
    author: "Siddharth Verma",
    role: "Next.js & TypeScript",
    source: "Google Reviews",
    quote:
      "Code reviews focused on real architecture instead of toy snippets. My frontend confidence jumped immediately.",
    rating: 5,
  },
  {
    id: "rev-8",
    author: "Ananya Joshi",
    role: "GST & Payroll Track",
    source: "Learner Survey",
    quote:
      "Every voucher entry and reconciliation exercise mirrored what firms actually ask for during onboarding.",
    rating: 5,
  },
  {
    id: "rev-9",
    author: "Vikram Shinde",
    role: "Python & SQL",
    source: "Alumni Portal",
    quote:
      "Clear recordings plus live weekend clinics kept me consistent from basics all the way to capstone delivery.",
    rating: 5,
  },
  {
    id: "rev-10",
    author: "Neha Chavan",
    role: "Office Automation",
    source: "Google Reviews",
    quote:
      "Shortcuts, spreadsheets, and typing drills cut my daily reporting time in half within a month.",
    rating: 5,
  },
  {
    id: "rev-11",
    author: "Prathamesh Gokhale",
    role: "Backend Engineering",
    source: "Trustpilot",
    quote:
      "Debugging APIs, auth flows, and deployments with trainers prepared me for technical rounds far better than videos alone.",
    rating: 5,
  },
  {
    id: "rev-12",
    author: "Divya Iyer",
    role: "Tally & Auditing",
    source: "Learner Survey",
    quote:
      "Concise notes and timed mock tests took all the guesswork out of exam week.",
    rating: 5,
  },
  {
    id: "rev-13",
    author: "Omkar Bhosale",
    role: "React Native Track",
    source: "Google Reviews",
    quote:
      "Shipping a working mobile build during the cohort gave me something concrete to demo in every screening call.",
    rating: 5,
  },
  {
    id: "rev-14",
    author: "Tanvi More",
    role: "Marathi Typing Pro",
    source: "Alumni Portal",
    quote:
      "Incremental accuracy targets kept me from building bad habits early on.",
    rating: 5,
  },
  {
    id: "rev-15",
    author: "Harshvardhan Rane",
    role: "Data Analytics",
    source: "Trustpilot",
    quote:
      "Turning messy datasets into dashboards with mentor feedback made my resume stand out right away.",
    rating: 5,
  },
  {
    id: "rev-16",
    author: "Pallavi Pawar",
    role: "Accounts Executive Prep",
    source: "Google Reviews",
    quote:
      "Supportive faculty and repeatable practice sheets helped me land my first accounting role.",
    rating: 5,
  },
  {
    id: "rev-17",
    author: "Nikhil Salvi",
    role: "Full-Stack Cohort",
    source: "Learner Survey",
    quote:
      "Even when I missed a live lecture due to shifts, the indexed recordings and notes kept me on track.",
    rating: 5,
  },
  {
    id: "rev-18",
    author: "Rutuja Kadam",
    role: "Excel & MIS",
    source: "Trustpilot",
    quote:
      "Pivot tables, lookups, and automation templates paid for the course in my first internship.",
    rating: 5,
  },
  {
    id: "rev-19",
    author: "Aarav Menon",
    role: "AI Foundations",
    source: "Alumni Portal",
    quote:
      "Practical evaluation rubrics and peer demos made learning ML workflows genuinely engaging.",
    rating: 5,
  },
  {
    id: "rev-20",
    author: "Shruti Jadhav",
    role: "Career Readiness",
    source: "Google Reviews",
    quote:
      "Mock interviews, portfolio polish, and steady encouragement got me across the finish line.",
    rating: 5,
  },
];

type ReviewProps = {
  heading?: string;
  subtitle?: string;
  reviews?: ReviewItem[];
  className?: string;
};

function MarqueeGroup({
  items,
  rowPrefix,
  copyIndex,
  activeKey,
  isPointerInside,
  onFocusCard,
  onLeaveCard,
}: {
  items: ReviewItem[];
  rowPrefix: "odd" | "even";
  copyIndex: number;
  activeKey: string | null;
  isPointerInside: boolean;
  onFocusCard: (key: string) => void;
  onLeaveCard: () => void;
}) {
  return (
    <div className="flex shrink-0 items-stretch gap-10 pr-10 sm:gap-14 sm:pr-14 lg:gap-16 lg:pr-16">
      {items.map((review, index) => {
        const key = `${rowPrefix}-${copyIndex}-${review.id}-${index}`;
        return (
          <div key={key} data-review-key={key} className="shrink-0">
            <ReviewCard
              review={review}
              isHighlighted={isPointerInside && activeKey === key}
              onFocusCard={() => onFocusCard(key)}
              onLeaveCard={onLeaveCard}
            />
          </div>
        );
      })}
    </div>
  );
}

function wrapMod(value: number, period: number) {
  if (period <= 0) return 0;
  return ((value % period) + period) % period;
}

export function Review({
  heading = "Loved by learners worldwide",
  subtitle = "Students, job-seekers & working professionals shipping real skills with Us",
  reviews = DEMO_REVIEWS,
  className = "",
}: ReviewProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const topRowRef = useRef<HTMLDivElement | null>(null);
  const bottomRowRef = useRef<HTMLDivElement | null>(null);

  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [isPointerInside, setIsPointerInside] = useState(false);

  const topOffsetRef = useRef(0);
  const bottomOffsetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const updateActiveCardFromPointer = useCallback((clientX: number, clientY: number) => {
    const container = trackRef.current;
    if (!container) return;

    const cards = container.querySelectorAll<HTMLElement>("[data-review-key]");
    let closestKey: string | null = null;
    let closestDistance = Number.POSITIVE_INFINITY;

    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const insideX = clientX >= rect.left && clientX <= rect.right;
      const insideY = clientY >= rect.top && clientY <= rect.bottom;

      if (insideX && insideY) {
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(clientX - cx, clientY - cy);
        if (dist < closestDistance) {
          closestDistance = dist;
          closestKey = card.dataset.reviewKey ?? null;
        }
      }
    });

    setActiveKey(closestKey);
  }, []);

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
              ".reviews-header",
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
          }, section);
          revert = () => context.revert();
        })
        .catch((error: unknown) => {
          console.error("Unable to load review animations.", error);
        });
    });

    return () => {
      cancelled = true;
      stopObserving();
      revert?.();
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const topSpeed = 38;
    const bottomSpeed = 34;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let isVisible = false;

    const stop = () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastTimeRef.current = null;
    };

    const tick = (now: number) => {
      if (!isVisible || document.hidden || reducedMotion.matches) {
        stop();
        return;
      }

      if (lastTimeRef.current !== null) {
        const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05);
        const topRow = topRowRef.current;
        const bottomRow = bottomRowRef.current;

        if (topRow && topRow.firstElementChild) {
          const topGroupWidth = (topRow.firstElementChild as HTMLElement).getBoundingClientRect().width;
          if (topGroupWidth > 0) {
            topOffsetRef.current = wrapMod(topOffsetRef.current + topSpeed * dt, topGroupWidth);
            topRow.style.transform = `translate3d(${-topOffsetRef.current}px, 0, 0)`;
          }
        }

        if (bottomRow && bottomRow.firstElementChild) {
          const bottomGroupWidth = (bottomRow.firstElementChild as HTMLElement).getBoundingClientRect().width;
          if (bottomGroupWidth > 0) {
            bottomOffsetRef.current = wrapMod(bottomOffsetRef.current - bottomSpeed * dt, bottomGroupWidth);
            bottomRow.style.transform = `translate3d(${-bottomOffsetRef.current}px, 0, 0)`;
          }
        }
      }

      lastTimeRef.current = now;
      rafRef.current = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (
        rafRef.current !== null ||
        !isVisible ||
        document.hidden ||
        reducedMotion.matches
      ) {
        return;
      }
      lastTimeRef.current = null;
      rafRef.current = window.requestAnimationFrame(tick);
    };

    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            isVisible = entry?.isIntersecting ?? false;
            if (isVisible) start();
            else stop();
          });
    if (observer) {
      observer.observe(section);
    } else {
      isVisible = true;
      start();
    }

    const updateVisibility = () => {
      if (document.hidden || reducedMotion.matches) stop();
      else start();
    };
    const handleReducedMotionChange = () => updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    reducedMotion.addEventListener("change", handleReducedMotionChange);

    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
      reducedMotion.removeEventListener("change", handleReducedMotionChange);
      stop();
    };
  }, []);

  const oddReviews = reviews.filter((_, idx) => idx % 2 === 0);
  const evenReviews = reviews.filter((_, idx) => idx % 2 === 1);

  const topItems = oddReviews.length ? oddReviews : reviews;
  const bottomItems = evenReviews.length ? evenReviews : reviews;

  return (
    <section
      id="reviews"
      ref={sectionRef}
      aria-labelledby="reviews-heading"
      className={`landing-snap-section relative w-full overflow-x-clip py-20 sm:pt-40 ${className}`}
    >
      <div className="mx-auto max-w-[90%]">
        <div className="reviews-header mx-auto w-fit max-w-full text-center">
          <h2
            id="reviews-heading"
            className="text-4xl font-normal tracking-tight text-foreground sm:whitespace-nowrap sm:text-6xl lg:text-7xl"
          >
            {heading}
          </h2>
          <p className="mt-4 text-lg text-muted-foreground sm:text-2xl">
            {subtitle}
          </p>
        </div>
      </div>

      <div
        ref={trackRef}
        onPointerEnter={(e) => {
          setIsPointerInside(true);
          updateActiveCardFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (!isPointerInside) setIsPointerInside(true);
          updateActiveCardFromPointer(e.clientX, e.clientY);
        }}
        onPointerLeave={() => {
          setIsPointerInside(false);
          setActiveKey(null);
        }}
        className="relative mt-14 space-y-9 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] sm:space-y-12"
      >
        <div className="overflow-hidden py-4">
          <div ref={topRowRef} className="flex w-max will-change-transform">
            {[0, 1, 2].map((copyIndex) => (
              <MarqueeGroup
                key={`top-group-${copyIndex}`}
                items={topItems}
                rowPrefix="odd"
                copyIndex={copyIndex}
                activeKey={activeKey}
                isPointerInside={isPointerInside}
                onFocusCard={(key) => setActiveKey(key)}
                onLeaveCard={() => setActiveKey(null)}
              />
            ))}
          </div>
        </div>

        <div className="overflow-hidden py-4">
          <div ref={bottomRowRef} className="flex w-max will-change-transform">
            {[0, 1, 2].map((copyIndex) => (
              <MarqueeGroup
                key={`bottom-group-${copyIndex}`}
                items={bottomItems}
                rowPrefix="even"
                copyIndex={copyIndex}
                activeKey={activeKey}
                isPointerInside={isPointerInside}
                onFocusCard={(key) => setActiveKey(key)}
                onLeaveCard={() => setActiveKey(null)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Review;