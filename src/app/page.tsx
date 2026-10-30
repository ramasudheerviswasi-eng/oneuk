import React from "react";
import { CustomerHeader } from "@/components/customer/CustomerHeader";
import { ProductComparisonFeed } from "@/components/customer/ProductComparisonFeed";

export default function CustomerHomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#073B2E]">
      {/* Top Heading Area: Deep Forest Green (#073B2E) */}
      <CustomerHeader />

      {/* Main Body Content: Pure White with Circular Corners */}
      <main className="flex-1 w-full bg-white sm:bg-[#F9FAF7] rounded-t-[28px] sm:rounded-t-[36px] shadow-2xl px-3 sm:px-4 py-4 sm:py-6 pb-28 md:pb-12 border-t border-white/20">
        <div className="max-w-5xl mx-auto w-full">
          {/* Direct Functional Command Center: Search, Categories & Price Comparison Feed */}
          <ProductComparisonFeed />
        </div>
      </main>
    </div>
  );
}
