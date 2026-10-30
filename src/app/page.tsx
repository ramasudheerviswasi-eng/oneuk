import React from "react";
import { CustomerHeader } from "@/components/customer/CustomerHeader";
import { ProductComparisonFeed } from "@/components/customer/ProductComparisonFeed";

export default function CustomerHomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#073B2E]">
      <CustomerHeader />

      <main className="flex-1 flex flex-col w-full">
        <ProductComparisonFeed />
      </main>
    </div>
  );
}
