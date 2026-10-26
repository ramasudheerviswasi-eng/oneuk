import React from "react";
import { CustomerHeader } from "@/components/customer/CustomerHeader";
import { ProductComparisonFeed } from "@/components/customer/ProductComparisonFeed";
import { Search, Scale, CalendarCheck, ShoppingBag, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function CustomerHomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <CustomerHeader />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-5 space-y-6">
        {/* Value Proposition Hero Banner (Search -> Compare -> Book -> Pickup) */}
        <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 rounded-3xl p-5 sm:p-7 text-white shadow-md relative overflow-hidden">
          <div className="max-w-xl space-y-2 relative z-10">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider bg-white/20 text-white backdrop-blur-xs">
              <ShoppingBag className="w-3.5 h-3.5" />
              Customer Pickup Marketplace
            </span>

            <h1 className="text-xl sm:text-3xl font-black tracking-tight leading-tight">
              Compare Grocery Prices Across Nearby Stores.
            </h1>

            <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
              Find who sells milk, bread, and essentials cheapest near you. Add items from multiple shops to one cart and pay upon collection.
            </p>
          </div>

          {/* 4-Step Visual Flow */}
          <div className="mt-5 pt-4 border-t border-white/20 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="flex items-center gap-2 text-blue-50">
              <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center font-bold text-white flex-shrink-0">
                1
              </div>
              <span className="font-semibold">Search items</span>
            </div>

            <div className="flex items-center gap-2 text-blue-50">
              <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center font-bold text-white flex-shrink-0">
                2
              </div>
              <span className="font-semibold">Compare prices</span>
            </div>

            <div className="flex items-center gap-2 text-blue-50">
              <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center font-bold text-white flex-shrink-0">
                3
              </div>
              <span className="font-semibold">Book for pickup</span>
            </div>

            <div className="flex items-center gap-2 text-blue-50">
              <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center font-bold text-white flex-shrink-0">
                4
              </div>
              <span className="font-semibold">Collect & Pay</span>
            </div>
          </div>
        </div>

        {/* Live Product Comparison Feed */}
        <ProductComparisonFeed />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-8 text-xs text-slate-500">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-bold text-slate-800">OneUK — Local Shops. Better Choices.</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Hyperlocal grocery price discovery and click-and-collect in the UK.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/store" className="text-blue-600 font-semibold hover:underline">
              Store Owner Portal
            </Link>
            <span className="text-slate-300">•</span>
            <Link href="/admin" className="text-slate-600 hover:underline">
              Marketplace Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
