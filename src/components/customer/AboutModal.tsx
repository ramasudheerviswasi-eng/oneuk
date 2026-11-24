"use client";

import React, { useEffect, useState } from "react";
import { X, Store, Zap, ShieldCheck, Clock, CheckCircle2 } from "lucide-react";
import { OneUKLogo } from "@/components/brand/OneUKLogo";
import { TermsAndPrivacyModal } from "@/components/common/TermsAndPrivacyModal";

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenGetStarted?: () => void;
}

export function AboutModal({
  isOpen,
  onClose,
  onOpenGetStarted,
}: AboutModalProps) {
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity animate-in fade-in cursor-pointer"
        aria-hidden="true"
      />

      <div className="min-h-full flex items-center justify-center p-4">
        <div className="relative bg-white w-full max-w-lg rounded-xl p-5 sm:p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <OneUKLogo variant="icon" size="sm" />
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Mission statement */}
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Local Groceries, Made Easier
            </h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              OneUK connects you with independent corner stores, bakeries, and grocers in your neighbourhood. Compare prices side-by-side, build one unified basket, and skip the queues.
            </p>
          </div>

          {/* How It Works - 4 Steps */}
          <div className="space-y-2.5 pt-1">
            <h3 className="text-xs font-bold text-slate-700">
              How collection works
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="w-6 h-6 rounded-lg bg-[#E8F5E9] text-[#073B2E] flex items-center justify-center font-bold text-xs flex-shrink-0">
                  1
                </div>
                <div>
                  <p className="font-bold text-slate-900">Search & Compare</p>
                  <p className="text-slate-500 mt-0.5">
                    See live prices sorted lowest-first across every independent shop within your radius.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="w-6 h-6 rounded-lg bg-[#E8F5E9] text-[#073B2E] flex items-center justify-center font-bold text-xs flex-shrink-0">
                  2
                </div>
                <div>
                  <p className="font-bold text-slate-900">One Unified Basket</p>
                  <p className="text-slate-500 mt-0.5">
                    Add milk from one store and bread from another. Your checkout splits automatically into separate store orders.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="w-6 h-6 rounded-lg bg-[#E8F5E9] text-[#073B2E] flex items-center justify-center font-bold text-xs flex-shrink-0">
                  3
                </div>
                <div>
                  <p className="font-bold text-slate-900">Single 4-Digit Pickup Code</p>
                  <p className="text-slate-500 mt-0.5">
                    You receive one trip code (e.g. #4821) and QR pass to show at each counter for instant verification.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="w-6 h-6 rounded-lg bg-[#E8F5E9] text-[#073B2E] flex items-center justify-center font-bold text-xs flex-shrink-0">
                  4
                </div>
                <div>
                  <p className="font-bold text-slate-900">Pay at the Counter</p>
                  <p className="text-slate-500 mt-0.5">
                    Zero online card processing fees. Pay each shop in cash or card directly when picking up your items.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2 pt-1">
            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-[#073B2E] hover:bg-[#052C22] text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
            >
              Got it, let's shop
            </button>

            {onOpenGetStarted && (
              <button
                onClick={onOpenGetStarted}
                className="w-full py-2 rounded-xl bg-lime-500/10 hover:bg-lime-500/20 text-[#073B2E] font-bold text-[11px] border border-lime-500/30 transition-all cursor-pointer active:scale-95"
              >
                Replay Get Started & Switch Portals
              </button>
            )}

            {/* Terms & Privacy Footnote */}
            <p className="text-[10.5px] text-slate-400 text-center pt-1">
              <button
                type="button"
                onClick={() => setIsTermsOpen(true)}
                className="hover:text-[#073B2E] hover:underline underline-offset-2 transition-colors cursor-pointer"
              >
                Terms &amp; Conditions
              </button>
              <span className="mx-1.5 text-slate-300">·</span>
              <button
                type="button"
                onClick={() => setIsTermsOpen(true)}
                className="hover:text-[#073B2E] hover:underline underline-offset-2 transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
            </p>
          </div>
        </div>
      </div>

      <TermsAndPrivacyModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
        initialSection="all"
      />
    </div>
  );
}
