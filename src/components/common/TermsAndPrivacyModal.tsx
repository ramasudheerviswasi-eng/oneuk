"use client";

import React, { useEffect, useRef, useState } from "react";
import { X, ShoppingBag, Store, ShieldCheck, CheckCircle2, ExternalLink } from "lucide-react";
import { OneUKLogo } from "@/components/brand/OneUKLogo";
import Link from "next/link";

export type TermsSection = "all" | "customer" | "store" | "privacy";

export interface TermsAndPrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSection?: TermsSection;
}

export function TermsAndPrivacyModal({
  isOpen,
  onClose,
  initialSection = "all",
}: TermsAndPrivacyModalProps) {
  const [activeSection, setActiveSection] = useState<TermsSection>(initialSection);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveSection(initialSection);
  }, [initialSection]);

  // Close on outside click or ESC key
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "unset";
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label="OneUK Terms & Conditions and Privacy Policy"
    >
      {/* Background click overlay */}
      <div
        onClick={onClose}
        className="fixed inset-0 cursor-pointer"
        aria-hidden="true"
      />

      {/* Tactile Bottom Sheet (Mobile) & Centered Card (Desktop) */}
      <div
        ref={modalRef}
        className="relative z-10 w-full sm:max-w-lg bg-white rounded-t-[28px] sm:rounded-3xl shadow-2xl border border-slate-200/90 max-h-[88vh] sm:max-h-[82vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-200"
      >
        {/* Mobile Swipe / Grabber Handle */}
        <div className="pt-2.5 pb-1 flex justify-center sm:hidden flex-shrink-0 cursor-grab">
          <div className="w-10 h-1 rounded-full bg-slate-300" />
        </div>

        {/* Header Bar */}
        <div className="px-5 pt-3.5 pb-3 sm:pt-5 sm:pb-3.5 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <OneUKLogo variant="icon" size="sm" />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight leading-tight truncate">
                Terms & Privacy Policy
              </h3>
              <p className="text-[10.5px] text-slate-500 font-medium leading-tight truncate mt-0.5">
                Plain English · UK GDPR & Trading Standards
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors active:scale-95 cursor-pointer -mr-1"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Pills */}
        <div className="px-5 py-2.5 bg-slate-50/80 border-b border-slate-100 flex items-center gap-1.5 overflow-x-auto scrollbar-none flex-shrink-0">
          {[
            { id: "all", label: "All Terms", icon: null },
            { id: "customer", label: "Shoppers", icon: ShoppingBag },
            { id: "store", label: "Store Partners", icon: Store },
            { id: "privacy", label: "Privacy (GDPR)", icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSection(tab.id as TermsSection)}
                className={`h-7 px-3 rounded-full text-[11px] font-bold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer active:scale-95 ${
                  isSelected
                    ? "bg-[#073B2E] text-white shadow-2xs"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {Icon && <Icon className="w-3 h-3" />}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 text-slate-700 text-xs leading-relaxed">
          {/* Section 1: Customer Terms */}
          {(activeSection === "all" || activeSection === "customer") && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
                <div className="w-5 h-5 rounded-md bg-[#073B2E]/10 text-[#073B2E] flex items-center justify-center flex-shrink-0">
                  <ShoppingBag className="w-3.5 h-3.5" />
                </div>
                <h4 className="text-xs font-black uppercase tracking-wider text-[#073B2E]">
                  1. Shopper Terms (Click & Collect & Delivery)
                </h4>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <p>
                    <strong className="text-slate-900 font-bold">Independent Shops:</strong> OneUK is a discovery and ordering connector. When you build a multi-store basket, your checkout automatically splits into individual store orders for each independent shop.
                  </p>
                </div>

                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <p>
                    <strong className="text-slate-900 font-bold">Fulfillment & 4-Digit Pass:</strong> For Click-and-Collect, you receive a 4-digit code (e.g. #4821) and QR pass to present at each store counter within your pickup window. For delivery, the store or local courier dispatches items to your UK address.
                  </p>
                </div>

                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <p>
                    <strong className="text-slate-900 font-bold">Pay Direct at Counter:</strong> OneUK does not charge your card online. You pay each shop in cash or card directly when collecting at the store till (or upon courier arrival).
                  </p>
                </div>

                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <p>
                    <strong className="text-slate-900 font-bold">Cancellations & Freshness:</strong> You may cancel pending or accepted orders at zero cost via your Live Order Tracker. The fulfilling shop is the legal seller responsible for grocery freshness, expiry dates, and allergen details.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Section 2: Store Terms */}
          {(activeSection === "all" || activeSection === "store") && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
                <div className="w-5 h-5 rounded-md bg-[#073B2E]/10 text-[#073B2E] flex items-center justify-center flex-shrink-0">
                  <Store className="w-3.5 h-3.5" />
                </div>
                <h4 className="text-xs font-black uppercase tracking-wider text-[#073B2E]">
                  2. Merchant Partner Terms
                </h4>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <p>
                    <strong className="text-slate-900 font-bold">Price & Inventory Honesty:</strong> Partner stores agree to maintain accurate shelf prices and stock availability on OneUK. You agree to charge the customer the exact quoted order price at till.
                  </p>
                </div>

                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <p>
                    <strong className="text-slate-900 font-bold">Till Verification:</strong> You agree to prepare orders for the customer&apos;s arrival and verify collection by scanning the customer&apos;s QR pass or checking their 4-digit code.
                  </p>
                </div>

                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <p>
                    <strong className="text-slate-900 font-bold">UK Food Standards:</strong> Partner stores confirm compliance with the UK Food Safety Act 1990 and Trading Standards. OneUK provides software connectivity and assumes no liability for spoiled or mislabelled inventory.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Section 3: Privacy Policy */}
          {(activeSection === "all" || activeSection === "privacy") && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
                <div className="w-5 h-5 rounded-md bg-[#073B2E]/10 text-[#073B2E] flex items-center justify-center flex-shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
                <h4 className="text-xs font-black uppercase tracking-wider text-[#073B2E]">
                  3. Privacy Notice (UK GDPR & DPA 2018)
                </h4>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <p>
                    <strong className="text-slate-900 font-bold">What We Collect:</strong> We collect your name, UK phone number, postcode, and delivery address strictly to fulfill your order and show nearby stores.
                  </p>
                </div>

                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <p>
                    <strong className="text-slate-900 font-bold">Zero Data Brokering:</strong> We never sell, rent, or trade your phone number or personal details to marketing agencies or third-party ad brokers.
                  </p>
                </div>

                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <p>
                    <strong className="text-slate-900 font-bold">Data Security:</strong> Your records are guarded by database Row-Level Security (RLS). You may request deletion of your account and order history at any time.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Bar */}
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/90 flex items-center justify-between gap-3 flex-shrink-0">
          <Link
            href="/terms"
            target="_blank"
            className="text-[11px] text-slate-500 hover:text-[#073B2E] font-medium flex items-center gap-1 transition-colors"
          >
            <span>Open standalone page</span>
            <ExternalLink className="w-3 h-3" />
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#073B2E] hover:bg-[#052C22] text-white font-bold text-xs shadow-xs active:scale-95 transition-all cursor-pointer"
          >
            Got it, close
          </button>
        </div>
      </div>
    </div>
  );
}
