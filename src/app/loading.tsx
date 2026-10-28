import React from "react";

export function FeedCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col animate-pulse">
      {/* Packshot Image Hero Skeleton */}
      <div className="p-2.5 pb-1">
        <div className="w-full aspect-[4/3] sm:aspect-square max-h-44 sm:max-h-48 rounded-xl bg-slate-100 flex items-center justify-center relative">
          <div className="absolute top-2 left-2 h-4 w-16 bg-slate-200/70 rounded" />
          <div className="w-12 h-12 rounded-lg bg-slate-200/50" />
        </div>
      </div>

      {/* Brand & Title Skeleton */}
      <div className="px-3 pt-1.5 pb-2 space-y-1.5">
        <div className="h-2.5 w-16 bg-slate-100 rounded" />
        <div className="h-3.5 w-3/4 bg-slate-200/80 rounded" />
      </div>

      {/* Store Listings Skeleton */}
      <div className="p-2 pt-0 space-y-1.5 flex-1">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="px-2.5 py-1.5 rounded-xl border border-slate-100 bg-slate-50/50 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <div className="w-4 h-4 rounded bg-slate-200 flex-shrink-0" />
              <div className="space-y-1 flex-1">
                <div className="h-2.5 w-20 bg-slate-200 rounded" />
                <div className="h-2 w-12 bg-slate-100 rounded" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-8 bg-slate-200 rounded" />
              <div className="h-6 w-12 bg-slate-200 rounded-lg" />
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <FeedCardSkeleton key={i} />
          ))}
        </div>
      </main>
    </div>
  );
}
