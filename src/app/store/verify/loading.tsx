import { Loader2, QrCode } from "lucide-react";

export default function StoreVerifyLoading() {
  return (
    <div className="max-w-md mx-auto space-y-4 py-4 animate-pulse">
      <div className="text-center space-y-1">
        <div className="h-6 w-36 bg-slate-200 rounded-lg mx-auto" />
        <div className="h-3 w-56 bg-slate-100 rounded-md mx-auto" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 p-8 flex flex-col items-center justify-center space-y-3 min-h-[300px]">
        <div className="w-12 h-12 rounded-2xl bg-[#E8F5E9] text-[#073B2E] flex items-center justify-center border border-emerald-200/80">
          <QrCode className="w-6 h-6 animate-pulse" />
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin text-[#073B2E]" />
          <span>Opening Till & Scanner...</span>
        </div>
      </div>
    </div>
  );
}
