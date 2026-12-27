"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import type { CourseItem } from "@signaldesk/course-catalog";

type CourseCardProps = {
  course: CourseItem;
  onEnroll?: (course: CourseItem) => void;
  className?: string;
};

export function CourseCard({
  course,
  onEnroll,
  className = "",
}: CourseCardProps) {
  const handleEnroll = () => {
    if (onEnroll) {
      onEnroll(course);
    }
  };

  return (
    <article className="course-card min-w-0 sm:h-full">
      <div
        className={`flex items-center justify-between gap-3 border-b border-white/15 py-3 sm:hidden ${className}`}
      >
        <div className="min-w-0">
          <h3 className="break-words text-lg leading-tight font-semibold tracking-tight text-white">
            {course.title}
          </h3>
          <p className="mt-1 break-words text-sm leading-relaxed text-neutral-300">
            {course.highlights.join(", ")}
          </p>
        </div>

        <button
          type="button"
          onClick={handleEnroll}
          aria-label={`Explore ${course.title}`}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <ArrowUpRight aria-hidden="true" className="h-6 w-6" />
        </button>
      </div>

      <div
        className={`hidden h-full flex-col justify-between rounded-2xl border-2 border-white/90 bg-black p-5 text-white transition-colors duration-200 hover:border-white sm:flex sm:border-2 sm:p-7 ${className}`}
      >
        <div className="min-w-0">
          <h3 className="my-2 break-words text-2xl leading-tight font-normal tracking-tight text-white sm:my-4 sm:text-4xl xl:text-5xl">
            {course.title}
          </h3>

          <p className="mt-3 break-words text-base leading-relaxed text-neutral-300 sm:mt-4 sm:text-lg xl:text-xl">
            {course.description}
          </p>

          <div className="mt-5 sm:mt-6">
            <h4 className="text-base font-semibold text-white sm:text-lg xl:text-xl">
              Course Highlights
            </h4>

            <ul className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 text-sm text-neutral-200 sm:grid-cols-2 sm:gap-y-2.5 sm:text-base xl:text-lg">
              {course.highlights.map((item) => (
                <li key={item} className="flex min-w-0 items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary sm:mt-2.5"
                  />
                  <span className="min-w-0 break-words">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <button
          type="button"
          onClick={handleEnroll}
          className="mt-6 w-full cursor-pointer rounded-md bg-primary px-4 py-3 text-center text-base font-medium text-white transition-colors duration-200 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:mt-8 sm:px-5 sm:text-lg xl:text-xl"
        >
          Enroll Now
        </button>
      </div>
    </article>
  );
}

export default CourseCard;