import React from "react";
import Link from "next/link";
import { ArrowLeft, ShoppingBag, Store, ShieldCheck, CheckCircle2 } from "lucide-react";
import { OneUKLogo } from "@/components/brand/OneUKLogo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions and Privacy Policy | OneUK",
  description:
    "Plain-English legal terms, merchant guidelines, and UK GDPR privacy statement for OneUK Hyperlocal Grocery Price Discovery & Pickup.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-emerald-100 selection:text-emerald-900">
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

      {/* Main Content */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8 space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-sm space-y-8">
          {/* Title Header */}
          <div className="space-y-2 border-b border-slate-100 pb-6">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-50 text-[#073B2E] border border-emerald-200/80">
              OneUK Platform Terms
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Terms & Conditions and Privacy Policy
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Last updated: November 2026 · Governing law: England & Wales (UK GDPR)
            </p>
          </div>

          {/* Section 1: Customer Terms */}
          <section className="space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
              <div className="w-6 h-6 rounded-lg bg-[#073B2E]/10 text-[#073B2E] flex items-center justify-center flex-shrink-0">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                1. Customer Terms (Click-and-Collect & Local Delivery)
              </h2>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed pl-1 sm:pl-2">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <p>
                  <strong className="text-slate-900 font-bold">Independent Shops:</strong> OneUK connects you with independent corner stores, bakeries, and grocers in your neighbourhood. When ordering across multiple shops in a single visit, your checkout automatically splits into individual store orders.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <p>
                  <strong className="text-slate-900 font-bold">4-Digit Pickup Pass:</strong> For Click-and-Collect, you receive a single 4-digit code (e.g. #4821) and QR code pass to show at each store counter within your selected pickup window. For delivery, items are dispatched directly to your UK address.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <p>
                  <strong className="text-slate-900 font-bold">Direct Counter Settlement:</strong> OneUK does not process online card payments on our platform. You pay each shop in cash or card directly when collecting at the till (or upon courier arrival).
                </p>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <p>
                  <strong className="text-slate-900 font-bold">Cancellations & Item Quality:</strong> You may cancel pending or accepted orders free of charge via your Live Order Tracker. The fulfilling shop is the legal seller responsible for food quality, expiration dates, and allergen information.
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: Store Terms */}
          <section className="space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
              <div className="w-6 h-6 rounded-lg bg-[#073B2E]/10 text-[#073B2E] flex items-center justify-center flex-shrink-0">
                <Store className="w-4 h-4" />
              </div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                2. Merchant Partner Terms
              </h2>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed pl-1 sm:pl-2">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <p>
                  <strong className="text-slate-900 font-bold">Pricing & Stock Accuracy:</strong> Partner shops agree to maintain accurate prices and inventory on OneUK. You agree to charge the customer the exact quoted order price at the till without unauthorized markups.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <p>
                  <strong className="text-slate-900 font-bold">Till Verification:</strong> You agree to prepare orders for customer collection and verify completion by scanning the customer&apos;s QR pass or checking their 4-digit code. You collect customer payments directly.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <p>
                  <strong className="text-slate-900 font-bold">UK Food Standards:</strong> Partner stores confirm compliance with the UK Food Safety Act 1990 and Trading Standards. OneUK provides software connectivity and assumes no liability for spoiled or mislabelled inventory.
                </p>
              </div>
            </div>
          </section>

          {/* Section 3: Privacy Notice */}
          <section className="space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
              <div className="w-6 h-6 rounded-lg bg-[#073B2E]/10 text-[#073B2E] flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                3. Privacy Notice (UK GDPR & DPA 2018)
              </h2>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed pl-1 sm:pl-2">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <p>
                  <strong className="text-slate-900 font-bold">Data We Collect:</strong> We collect your name, mobile phone number, UK postcode, and delivery address strictly to facilitate order fulfillment and calculate walking/delivery distances.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <p>
                  <strong className="text-slate-900 font-bold">Zero Data Brokering:</strong> We never sell, rent, or trade your personal information or phone numbers to third-party ad brokers or marketing agencies.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <p>
                  <strong className="text-slate-900 font-bold">Data Security & Rights:</strong> Records are guarded by database Row-Level Security (RLS). Under UK GDPR, you have the right to inspect or request deletion of your account and order history at any time.
                </p>
              </div>
            </div>
          </section>

          {/* Footer Back Button */}
          <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
            <Link
              href="/"
              className="px-5 py-2.5 rounded-xl bg-[#073B2E] hover:bg-[#052C22] text-white font-bold text-xs shadow-xs transition-all active:scale-95 cursor-pointer inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to OneUK Storefront</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
