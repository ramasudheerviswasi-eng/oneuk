import { Loader2 } from "lucide-react";

export default function StoreOrdersLoading() {
  return (
    <div className="space-y-4 max-w-5xl mx-auto animate-pulse">
      {/* Header Skeleton */}
      <div className="flex items-center justify-between">
        <div className="space-y-1.5">
          <div className="h-6 w-44 bg-slate-200 rounded-lg" />
          <div className="h-3 w-64 bg-slate-100 rounded-md" />
        </div>
        <div className="h-8 w-24 bg-slate-200 rounded-xl" />
      </div>

      {/* Search and Filter Skeleton */}
      <div className="h-10 bg-slate-200 rounded-xl w-full" />

      {/* Tabs Skeleton */}
      <div className="flex gap-2">
        <div className="h-8 w-24 bg-slate-200 rounded-xl" />
        <div className="h-8 w-20 bg-slate-100 rounded-xl" />
        <div className="h-8 w-28 bg-slate-100 rounded-xl" />
      </div>

      {/* Order Cards Skeleton */}
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="h-7 w-20 bg-emerald-100/60 rounded-xl" />
              <div className="h-4 w-28 bg-slate-200 rounded-md" />
              <div className="h-6 w-16 bg-slate-200 rounded-md" />
            </div>
            <div className="h-16 bg-slate-50 rounded-xl" />
            <div className="h-9 bg-slate-200 rounded-xl w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
