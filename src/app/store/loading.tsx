import { Loader2 } from "lucide-react";

export default function StoreLoading() {
  return (
    <div className="space-y-4 max-w-5xl mx-auto py-6 animate-pulse">
      {/* Top Title Skeleton */}
      <div className="space-y-2">
        <div className="h-6 w-48 bg-slate-200 rounded-lg" />
        <div className="h-3.5 w-72 bg-slate-100 rounded-md" />
      </div>

      {/* Card Skeleton */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-8 flex flex-col items-center justify-center space-y-3 min-h-[220px]">
        <Loader2 className="w-6 h-6 animate-spin text-[#073B2E]" />
        <p className="text-xs font-semibold text-slate-500">Loading store data...</p>
      </div>
    </div>
  );
}
