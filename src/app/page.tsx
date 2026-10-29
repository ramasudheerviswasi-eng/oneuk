import React from "react";
import { CustomerHeader } from "@/components/customer/CustomerHeader";
import { ProductComparisonFeed } from "@/components/customer/ProductComparisonFeed";
import Link from "next/link";
import { Store, ShieldCheck } from "lucide-react";

export default function CustomerHomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <CustomerHeader />

      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-4 py-4 sm:py-6 pb-24 md:pb-8">
        {/* Direct Functional Command Center: Search, Categories & Price Comparison Feed */}
        <ProductComparisonFeed />
      </main>

      {/* Discrete Big-Tech Utility Footer with Differentiated Portal CTAs */}
      <footer className="border-t border-slate-200/80 bg-white py-5 text-xs pb-24 md:pb-5">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-slate-400 font-medium text-xs">
            © OneUK • Hyperlocal Click & Collect
          </p>
          <div className="flex items-center gap-2">
            <Link
              href="/store"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F2F4F7] hover:bg-slate-200 border border-slate-200/90 text-[#0F2747] font-bold text-xs transition-all active:scale-95 shadow-2xs"
            >
              <Store className="w-3.5 h-3.5 text-slate-500" />
              <span>Store Portal</span>
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F2F4F7] hover:bg-slate-200 border border-slate-200/90 text-[#0F2747] font-bold text-xs transition-all active:scale-95 shadow-2xs"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
