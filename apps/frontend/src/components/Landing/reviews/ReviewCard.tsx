"use client";

import React from "react";
import { Star } from "lucide-react";

export type ReviewItem = {
  id: string;
  author: string;
  role: string;
  source: string;
  quote: string;
  rating?: number;
};

type ReviewCardProps = {
  review: ReviewItem;
  isHighlighted?: boolean;
  onFocusCard?: () => void;
  onLeaveCard?: () => void;
};

export function ReviewCard({
  review,
  isHighlighted = false,
  onFocusCard,
  onLeaveCard,
}: ReviewCardProps) {
  const rating = Math.min(Math.max(review.rating ?? 5, 1), 5);

  return (
    <article
      tabIndex={0}
      onMouseEnter={onFocusCard}
      onMouseLeave={onLeaveCard}
      onFocus={onFocusCard}
      onBlur={onLeaveCard}
      className={`group flex h-[230px] w-[310px] shrink-0 flex-col justify-between rounded-2xl border p-6 text-left transition-all duration-300 ease-out sm:h-[248px] sm:w-[370px] sm:p-7 ${
        isHighlighted
          ? "scale-[1.02] border-secondary bg-primary text-primary-foreground shadow-[0_18px_50px_-10px_rgba(59,91,255,0.65)] ring-1 ring-secondary/70"
          : "border-white/10 bg-card/90 text-card-foreground shadow-sm hover:border-primary/50"
      }`}
    >
      <div className="space-y-4">
        <div
          className="flex items-center gap-1"
          aria-label={`${rating} out of 5 stars`}
        >
          {Array.from({ length: rating }).map((_, idx) => (
            <Star
              key={idx}
              className={`h-4 w-4 fill-current ${
                isHighlighted ? "text-secondary" : "text-secondary"
              }`}
            />
          ))}
        </div>

        <p
          className={`line-clamp-4 text-sm leading-relaxed sm:text-[15px] ${
            isHighlighted ? "text-primary-foreground/95" : "text-foreground/85"
          }`}
        >
          {review.quote}
        </p>
      </div>

      <footer className="flex items-center gap-3 pt-4">
        <div
          aria-hidden="true"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
            isHighlighted
              ? "bg-secondary text-secondary-foreground"
              : "bg-primary/15 text-primary ring-1 ring-primary/30"
          }`}
        >
          {review.author
            .split(" ")
            .map((part) => part[0])
            .slice(0, 2)
            .join("")
            .toUpperCase()}
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold leading-tight">
            {review.author}
          </p>
          <p
            className={`truncate text-xs leading-tight ${
              isHighlighted ? "text-primary-foreground/80" : "text-muted-foreground"
            }`}
          >
            {review.role} · {review.source}
          </p>
        </div>
      </footer>
    </article>
  );
}

export default ReviewCard;