"use client";

import React, { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import { COURSE_CATALOG, type CourseItem } from "@signaldesk/course-catalog";
import { observeNearViewport } from "@/lib/observe-near-viewport";
import { CourseCard } from "./CourseCard";
import { GsapButton } from "../../common/Gsapbutton";
import { Svg } from "../../layout/Svg";

type CoursesProps = {
  courses?: readonly CourseItem[];
  onExploreAll?: () => void;
  onEnroll?: (course: CourseItem) => void;
  className?: string;
};

export function Courses({
  courses = COURSE_CATALOG,
  onExploreAll,
  onEnroll,
  className = "",
}: CoursesProps) {
  const router = useRouter();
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
            gsap.from(".course-card", {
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
          console.error("Unable to load course animations.", error);
        });
    });

    return () => {
      cancelled = true;
      stopObserving();
      revert?.();
    };
  }, []);

  return (
    <section
      id="courses"
      ref={sectionRef}
      aria-labelledby="provided-courses-heading"
      className={`landing-snap-section w-full  ${className}`}
    >
      <div className="mx-auto bg-black px-5 py-5 text-white shadow-2xl sm:px-10 sm:py-15">
        <div className=" pt-18 flex-col justify-between gap-6 sm:flex lg:flex-row lg:items-start">
          <h2
            id="provided-courses-heading"
            className="text-4xl leading-[1.05] font-normal tracking-tight text-white sm:text-6xl lg:text-7xl"
          >
            Our Provided
            <br />
            <span className="text-primary">Quality</span> Courses
          </h2>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div className="hidden pt-9 sm:block">
              <GsapButton
                variant="custom"
                onClick={onExploreAll ?? (() => router.push("/courses"))}
                className="group h-16 shrink-0 px-8 text-lg sm:h-24 sm:px-12 sm:text-2xl"
              >
                <span className="text-lg sm:text-2xl">Explore All</span>
                <Svg
                  src="/assets/next.svg"
                  className="size-6 -rotate-45 text-white transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:size-10"
                />
              </GsapButton>
            </div>
          </div>

          
        </div>

        <div className="mt-8 grid grid-cols-1 gap-0 sm:mt-12 sm:gap-6 md:grid-cols-2 lg:min-h-[64vh] lg:auto-rows-fr xl:grid-cols-4">
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onEnroll={
                onEnroll ?? (() => router.push(`/courses?course=${course.id}`))
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Courses;