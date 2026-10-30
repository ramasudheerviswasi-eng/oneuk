import React from "react";
import { CustomerHeader } from "@/components/customer/CustomerHeader";
import { ProductComparisonFeed } from "@/components/customer/ProductComparisonFeed";
import Link from "next/link";
import { Store, ShieldCheck } from "lucide-react";

export default function CustomerHomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F9FAF7]">
      <CustomerHeader />

      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-4 py-3 sm:py-5 pb-24 md:pb-8">
        {/* Direct Functional Command Center: Search, Categories & Price Comparison Feed */}
        <ProductComparisonFeed />
      </main>

      {/* Elegant British Grocery Footer with Brand Seal & Portal CTAs */}
      <footer className="border-t border-[#E8ECE5] bg-white py-6 text-xs pb-24 md:pb-6">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-center sm:text-left">
            <span className="w-2 h-2 rounded-full bg-[#073B2E]" />
            <p className="text-slate-600 font-medium text-xs">
              <strong className="text-[#073B2E] font-bold">OneUK</strong> • Local Shops. Better Prices. Smarter Shopping.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/store"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F3F5F3] hover:bg-[#E8ECE5] border border-slate-200/80 text-[#073B2E] font-bold text-xs transition-all active:scale-95 shadow-2xs"
            >
              <Store className="w-3.5 h-3.5 text-[#073B2E]" />
              <span>Store Portal</span>
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F3F5F3] hover:bg-[#E8ECE5] border border-slate-200/80 text-[#073B2E] font-bold text-xs transition-all active:scale-95 shadow-2xs"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#073B2E]" />
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
