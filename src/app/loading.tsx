import React from "react";

export function FeedCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col animate-pulse">
      {/* Product Header Skeleton */}
      <div className="px-3.5 py-3 sm:px-4 sm:py-3.5 border-b border-slate-100 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-9 h-9 rounded-xl bg-slate-100 flex-shrink-0" />
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="h-2.5 w-20 bg-slate-100 rounded" />
            <div className="h-4 w-36 bg-slate-200 rounded" />
          </div>
        </div>
        <div className="h-5 w-16 bg-emerald-50 rounded-md" />
      </div>

      {/* Store Listings Skeleton */}
      <div className="p-2 space-y-1.5 flex-1">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="px-3 py-2 rounded-xl border border-slate-100 bg-slate-50/50 flex items-center justify-between gap-2.5"
          >
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <div className="w-5 h-5 rounded bg-slate-200 flex-shrink-0" />
              <div className="space-y-1 flex-1">
                <div className="h-3 w-28 bg-slate-200 rounded" />
                <div className="h-2 w-16 bg-slate-100 rounded" />
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <div className="h-3.5 w-10 bg-slate-200 rounded" />
              <div className="h-6 w-14 bg-slate-100 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function RootLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      {/* Header Skeleton */}
      <div className="h-14 sm:h-16 border-b border-slate-200 bg-white/95 px-4 flex items-center justify-between max-w-5xl mx-auto w-full">
        <div className="h-7 w-24 bg-slate-200 rounded-lg animate-pulse" />
        <div className="h-9 w-40 bg-slate-100 rounded-full animate-pulse" />
        <div className="h-9 w-20 bg-emerald-100/60 rounded-xl animate-pulse" />
      </div>

      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4">
        {/* Search Bar Skeleton */}
        <div className="h-11 bg-white rounded-2xl border border-slate-200/90 shadow-2xs animate-pulse" />

        {/* Category Chips Skeleton */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-8 w-24 bg-white border border-slate-200 rounded-full animate-pulse flex-shrink-0"
            />
          ))}
        </div>

        {/* Status Line Skeleton */}
        <div className="flex items-center justify-between px-1">
          <div className="h-3.5 w-32 bg-slate-200 rounded animate-pulse" />
          <div className="h-5 w-24 bg-slate-100 rounded-md animate-pulse" />
        </div>

        {/* Comparison Cards Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <FeedCardSkeleton key={i} />
          ))}
        </div>
      </main>
    </div>
  );
}
