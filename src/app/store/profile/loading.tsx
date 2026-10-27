import { Loader2 } from "lucide-react";

export default function StoreProfileLoading() {
  return (
    <div className="max-w-xl mx-auto space-y-4 py-4 animate-pulse">
      <div className="space-y-1.5">
        <div className="h-6 w-36 bg-slate-200 rounded-lg" />
        <div className="h-3 w-48 bg-slate-100 rounded-md" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="h-10 bg-slate-100 rounded-xl" />
        <div className="h-10 bg-slate-100 rounded-xl" />
        <div className="h-10 bg-slate-100 rounded-xl" />
      </div>
    </div>
  );
}
