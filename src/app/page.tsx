import React from "react";
import { CustomerHeader } from "@/components/customer/CustomerHeader";
import { ProductComparisonFeed } from "@/components/customer/ProductComparisonFeed";

export default function CustomerHomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F9FAF7]">
      <CustomerHeader />

      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-4 py-3 sm:py-5 pb-24 md:pb-8">
        {/* Direct Functional Command Center: Search, Categories & Price Comparison Feed */}
        <ProductComparisonFeed />
      </main>
    </div>
  );
}
