"use client";

import React from "react";

export type PillSide = "left" | "right";

export type FeaturePillItem = {
  label: string;
  side: PillSide;
  offsetClass?: string;
};

type FeaturePillProps = {
  label: string;
  side: PillSide;
  index: number;
  offsetClass?: string;
  className?: string;
};

export function FeaturePill({
  label,
  side,
  index,
  offsetClass = "",
  className = "",
}: FeaturePillProps) {
  const sideClass = side === "left" ? "feature-pill-left" : "feature-pill-right";

  return (
    <div
      data-pill-index={index}
      className={`${sideClass} will-change-transform ${offsetClass}`}
    >
      <div
        className={`feature-pill-float rounded-full bg-white px-8 py-5 text-base font-normal text-black shadow-sm sm:px-11 sm:py-11 sm:text-3xl ${className}`}
      >
        {label}
      </div>
    </div>
  );
}

export default FeaturePill;
