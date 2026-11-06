import React from "react";

export function FeedCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col animate-pulse">
      {/* Packshot Image Skeleton */}
      <div className="w-full aspect-square bg-slate-100/80 p-3 flex items-center justify-center relative">
        <div className="w-12 h-12 rounded-xl bg-slate-200/60" />
        <div className="absolute bottom-2 right-2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-200/80" />
      </div>

      {/* Details Skeleton */}
      <div className="p-2.5 sm:p-3 space-y-2 flex-1 flex flex-col justify-between">
        <div className="space-y-1.5">
          <div className="h-3 w-4/5 bg-slate-200/80 rounded" />
          <div className="h-2.5 w-3/5 bg-slate-150 rounded" />
        </div>
        <div className="space-y-1 pt-1">
          <div className="h-4 w-12 bg-slate-200 rounded" />
          <div className="h-2.5 w-20 bg-slate-150 rounded" />
        </div>
        <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between">
          <div className="h-2.5 w-20 bg-slate-150 rounded" />
          <div className="h-2.5 w-8 bg-slate-150 rounded" />
        </div>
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
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
            <FeedCardSkeleton key={i} />
          ))}
        </div>
      </main>
    </div>
  );
}
