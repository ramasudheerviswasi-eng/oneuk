import React from "react";
import { CustomerHeader } from "@/components/customer/CustomerHeader";
import { ProductComparisonFeed } from "@/components/customer/ProductComparisonFeed";
import { OneUKLogo } from "@/components/brand/OneUKLogo";
import { Store, Leaf, Zap, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";

export default function CustomerHomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <CustomerHeader />

      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-4 py-3 sm:py-5 space-y-4 sm:space-y-6">
        {/* Sleek, Compact Big-Tech Hero (Budgeted for 375px mobile screen space) */}
        <div className="bg-gradient-to-r from-[#0F2747] via-[#0B5C30] to-[#0B8E3B] rounded-2xl sm:rounded-3xl p-4 sm:p-6 text-white shadow-sm relative overflow-hidden">
          {/* Subtle background ambient graphic */}
          <div className="absolute -right-6 -bottom-10 opacity-10 pointer-events-none">
            <svg viewBox="0 0 200 200" className="w-56 h-56 fill-white">
              <path d="M100 20C40 20 20 80 20 130C20 160 40 180 70 180C130 180 180 120 180 60C180 30 150 20 100 20Z" />
            </svg>
          </div>

          <div className="relative z-10 space-y-1.5 sm:space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/15 text-white backdrop-blur-xs border border-white/10">
              <Sparkles className="w-3 h-3 text-[#A7D949]" />
              <span>Hyperlocal Click & Collect</span>
            </div>

            <h1 className="text-lg sm:text-3xl font-black tracking-tight leading-tight">
              Compare Grocery Prices Across Nearby Shops.
            </h1>

            <p className="text-xs sm:text-sm text-slate-200 max-w-xl leading-relaxed">
              Find who has your essentials cheapest, add items across multiple local stores to one basket, and pay upon collection.
            </p>

            {/* 4 Micro Trust Badges in a single horizontal row */}
            <div className="pt-2 flex items-center gap-2 sm:gap-4 overflow-x-auto scrollbar-none text-[10px] sm:text-xs text-white/90 font-semibold">
              <span className="flex items-center gap-1 whitespace-nowrap bg-white/10 px-2 py-1 rounded-lg border border-white/10">
                <Store className="w-3 h-3 text-[#A7D949]" />
                Local Independent Shops
              </span>
              <span className="flex items-center gap-1 whitespace-nowrap bg-white/10 px-2 py-1 rounded-lg border border-white/10">
                <Zap className="w-3 h-3 text-[#A7D949]" />
                Lowest Price First
              </span>
              <span className="flex items-center gap-1 whitespace-nowrap bg-white/10 px-2 py-1 rounded-lg border border-white/10">
                <ShieldCheck className="w-3 h-3 text-[#A7D949]" />
                Pay in Store at Collection
              </span>
            </div>
          </div>
        </div>

        {/* Live Product Comparison Hub (Search + PhonePe Category Tiles + Ranked Price Cards) */}
        <ProductComparisonFeed />
      </main>

      {/* Brand Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-8 text-xs text-slate-500">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center sm:text-left">
            <OneUKLogo showTagline showSubtext size="sm" />
            <p className="text-[11px] text-slate-400 max-w-sm">
              OneUK is a registered trademark. Hyperlocal grocery price discovery and click-and-collect across the UK.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-bold text-[#0F2747]">
            <Link href="/store" className="hover:text-[#0B8E3B] transition-colors">
              Store Owner Portal
            </Link>
            <span className="text-slate-300">•</span>
            <Link href="/admin" className="hover:text-[#0B8E3B] transition-colors">
              Marketplace Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
