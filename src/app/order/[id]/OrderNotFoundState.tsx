"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, ShoppingBag } from "lucide-react";
import { OneUKLogo } from "@/components/brand/OneUKLogo";

interface OrderNotFoundStateProps {
  orderId: string;
}

export function OrderNotFoundState({ orderId }: OrderNotFoundStateProps) {
  useEffect(() => {
    if (typeof window !== "undefined" && orderId) {
      try {
        const stored = localStorage.getItem("oneuk_recent_orders");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            const filtered = parsed.filter((o: any) => o.id !== orderId);
            localStorage.setItem("oneuk_recent_orders", JSON.stringify(filtered));
          }
        }
      } catch (e) {
        console.warn("Could not prune stale order from localStorage:", e);
      }
    }
  }, [orderId]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-bold text-slate-800 hover:text-[#073B2E] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Storefront</span>
          </Link>
          <OneUKLogo variant="icon" size="sm" />
          <div className="w-16" />
        </div>
      </header>

      {/* Main Expired/Not Found Card */}
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-16 flex flex-col items-center justify-center text-center">
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-4 shadow-sm w-full">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200/70 flex items-center justify-center mx-auto shadow-2xs">
            <Clock className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-lg font-black text-slate-900 tracking-tight">
              Order Not Found or Expired
            </h1>
            <p className="text-xs text-slate-500 leading-relaxed">
              This order pass is no longer active in the system. It has been automatically removed from your saved device orders.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#073B2E] hover:bg-[#052C22] text-white font-bold text-xs shadow-xs active:scale-95 transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Back to Marketplace</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
