import React from "react";
import { CustomerHeader } from "@/components/customer/CustomerHeader";
import { ProductComparisonFeed } from "@/components/customer/ProductComparisonFeed";
import { OneUKLogo } from "@/components/brand/OneUKLogo";
import { Store, Leaf, Clock, ShieldCheck, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";

export default function CustomerHomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <CustomerHeader />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-5 space-y-6">
        {/* Brand Hero Banner based on C2 Brand Identity Board */}
        <div className="bg-gradient-to-r from-[#0F2747] via-[#0D3831] to-[#0B8E3B] rounded-3xl p-5 sm:p-8 text-white shadow-md relative overflow-hidden">
          {/* Subtle background decorative leaf accent */}
          <div className="absolute -right-8 -bottom-10 opacity-10 pointer-events-none">
            <svg viewBox="0 0 200 200" className="w-64 h-64 fill-white">
              <path d="M100 20C40 20 20 80 20 130C20 160 40 180 70 180C130 180 180 120 180 60C180 30 150 20 100 20Z" />
            </svg>
          </div>

          <div className="max-w-xl space-y-2.5 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/15 text-white backdrop-blur-xs border border-white/10">
              <Sparkles className="w-3.5 h-3.5 text-[#A7D949]" />
              <span>Shop ahead. Skip the queue.</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
              Local groceries, <br className="hidden sm:inline" />made easier.
            </h1>

            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-lg">
              Compare prices across nearby independent shops, get the cheapest basket, and collect in minutes. Pay at the counter.
            </p>
          </div>

          {/* 4 Brand Value Pillars (From C2 Brand Board: Local Shops, Fresh Groceries, Save Time, Trusted & Safe) */}
          <div className="mt-6 pt-5 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-xs rounded-xl p-2.5 border border-white/10">
              <div className="w-8 h-8 rounded-lg bg-[#A7D949]/20 text-[#A7D949] flex items-center justify-center flex-shrink-0">
                <Store className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold block text-white leading-tight">Local Shops</span>
                <span className="text-[10px] text-slate-300">Independent stores</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-xs rounded-xl p-2.5 border border-white/10">
              <div className="w-8 h-8 rounded-lg bg-[#A7D949]/20 text-[#A7D949] flex items-center justify-center flex-shrink-0">
                <Leaf className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold block text-white leading-tight">Fresh Groceries</span>
                <span className="text-[10px] text-slate-300">Daily local stock</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-xs rounded-xl p-2.5 border border-white/10">
              <div className="w-8 h-8 rounded-lg bg-[#A7D949]/20 text-[#A7D949] flex items-center justify-center flex-shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold block text-white leading-tight">Save Time</span>
                <span className="text-[10px] text-slate-300">Ready on arrival</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-xs rounded-xl p-2.5 border border-white/10">
              <div className="w-8 h-8 rounded-lg bg-[#A7D949]/20 text-[#A7D949] flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold block text-white leading-tight">Trusted & Safe</span>
                <span className="text-[10px] text-slate-300">Pay in store</span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Product Comparison Feed */}
        <ProductComparisonFeed />
      </main>

      {/* Brand Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-8 text-xs text-slate-500">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <OneUKLogo showTagline size="sm" />
            <p className="text-xs font-medium text-slate-600">
              Local shops. Fresh groceries. Your time back.
            </p>
            <p className="text-[11px] text-slate-400">
              Hyperlocal grocery price discovery and click-and-collect across the UK.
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
