"use client";

import { AsciiSkeleton } from "ascii-reveal";
import type { ReactNode } from "react";

function SkeletonCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 overflow-hidden rounded-xl border border-border bg-card p-4 ${className}`}>
      {children}
    </section>
  );
}

function SkeletonLines({ count = 3 }: { count?: number }) {
  return <AsciiSkeleton variant="terminal" lines={count} />;
}

export default function ProjectLoadingSkeleton() {
  return (
    <main
      aria-label="Loading project dashboard"
      aria-busy="true"
      className="h-[calc(100dvh-5rem)] min-h-0 overflow-hidden text-foreground"
    >
      <div className="mx-auto flex h-full w-full flex-col gap-4 px-4 pb-4 pt-4 sm:px-6 lg:px-8">
        <div className="grid shrink-0 grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="space-y-2">
              <SkeletonLines count={1} />
              <div className="h-7 overflow-hidden">
                <AsciiSkeleton variant="terminal" rows={2} width={28} height={28} />
              </div>
            </div>
          ))}
        </div>

        <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[0.72fr_3.2fr_0.72fr]">
          <SkeletonCard className="hidden lg:block">
            <div className="mb-5 h-5 overflow-hidden"><SkeletonLines count={1} /></div>
            <div className="space-y-3">
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="rounded-lg border border-border p-3">
                  <SkeletonLines count={2} />
                </div>
              ))}
            </div>
            <div className="mt-12"><SkeletonLines count={2} /></div>
          </SkeletonCard>

          <SkeletonCard className="flex min-h-[260px] flex-col">
            <div className="mb-4 flex items-center justify-between">
              <div className="w-44"><SkeletonLines count={1} /></div>
              <div className="w-36"><SkeletonLines count={1} /></div>
            </div>
            <div className="min-h-0 flex-1 overflow-hidden rounded-lg">
              <AsciiSkeleton variant="terminal" rows={14} width={80} height={80} />
            </div>
          </SkeletonCard>

          <SkeletonCard className="hidden lg:flex lg:flex-col">
            <div className="mb-5"><SkeletonLines count={1} /></div>
            <AsciiSkeleton variant="terminal" rows={8} width={48} height={48} />
            <div className="mt-auto"><SkeletonLines count={2} /></div>
          </SkeletonCard>
        </div>

        <div className="grid min-h-0 flex-1 gap-4 md:grid-cols-[1.45fr_0.78fr_1.05fr]">
          <SkeletonCard className="min-h-[220px]">
            <div className="mb-4 w-40"><SkeletonLines count={1} /></div>
            <div className="space-y-3">
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="rounded-lg border border-border p-3">
                  <SkeletonLines count={3} />
                </div>
              ))}
            </div>
          </SkeletonCard>

          <SkeletonCard className="hidden min-h-[220px] md:block">
            <div className="mb-5 w-32"><SkeletonLines count={1} /></div>
            <div className="flex justify-center">
              <AsciiSkeleton variant="terminal" rows={8} width={96} height={96} circle />
            </div>
          </SkeletonCard>

          <SkeletonCard className="hidden min-h-[220px] md:flex md:flex-col">
            <div className="mb-5 w-36"><SkeletonLines count={1} /></div>
            <SkeletonLines count={4} />
            <div className="mt-auto"><SkeletonLines count={2} /></div>
          </SkeletonCard>
        </div>
      </div>
    </main>
  );
}
