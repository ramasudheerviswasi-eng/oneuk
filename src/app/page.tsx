import React from "react";
import { CustomerHeader } from "@/components/customer/CustomerHeader";
import { ProductComparisonFeed } from "@/components/customer/ProductComparisonFeed";
import Link from "next/link";

export default function CustomerHomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <CustomerHeader />

      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-4 py-4 sm:py-6">
        {/* Direct Functional Command Center: Search, Categories & Price Comparison Feed */}
        <ProductComparisonFeed />
      </main>

      {/* Discrete Big-Tech Utility Footer (Zero Clutter) */}
      <footer className="border-t border-slate-200/60 bg-white py-6 text-xs text-slate-400">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-semibold text-slate-500">
            OneUK • Hyperlocal Grocery Click & Collect
          </p>
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
            <Link href="/store" className="hover:text-[#0B8E3B] transition-colors">
              Store Owner Portal
            </Link>
            <span className="text-slate-200">•</span>
            <Link href="/admin" className="hover:text-[#0B8E3B] transition-colors">
              Marketplace Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
