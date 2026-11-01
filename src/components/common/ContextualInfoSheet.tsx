"use client";

import React, { useEffect, useRef } from "react";
import { X, LucideIcon } from "lucide-react";

export interface ContextualInfoItem {
  title: string;
  desc: string;
  icon?: LucideIcon;
  badge?: string;
  badgeColor?: string;
}

export interface ContextualInfoSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  items: ContextualInfoItem[];
  footnote?: string;
}

export function ContextualInfoSheet({
  isOpen,
  onClose,
  title,
  subtitle,
  items,
  footnote,
}: ContextualInfoSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);

  // Close on outside click or ESC key
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (sheetRef.current && !sheetRef.current.contains(e.target as Node)) {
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
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Background click overlay */}
      <div
        onClick={onClose}
        className="fixed inset-0 cursor-pointer"
        aria-hidden="true"
      />

      {/* Tactile Bottom Sheet (Mobile) & Centered Card (Desktop) */}
      <div
        ref={sheetRef}
        className="relative z-10 w-full sm:max-w-md bg-white rounded-t-[28px] sm:rounded-3xl shadow-2xl border border-slate-200/90 max-h-[85vh] sm:max-h-[80vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-250 select-none"
      >
        {/* Mobile Swipe / Grabber Handle */}
        <div className="pt-2.5 pb-1 flex justify-center sm:hidden flex-shrink-0 cursor-grab active:cursor-grabbing">
          <div className="w-10 h-1.5 rounded-full bg-slate-300/80" />
        </div>

        {/* Header Bar */}
        <div className="px-5 pt-3 pb-3 sm:pt-5 sm:pb-3.5 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              {title}
            </h3>
            {subtitle && (
              <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors active:scale-90 cursor-pointer -mr-1"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Subtractive Points (Instagram Geometry) */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="space-y-1">
                {/* 1-Second F-Scan High-Contrast Title */}
                <div className="flex items-center gap-2">
                  {Icon && (
                    <div className="w-5 h-5 rounded-md bg-[#073B2E]/10 text-[#073B2E] flex items-center justify-center flex-shrink-0">
                      <Icon className="w-3.5 h-3.5 stroke-[2.2]" />
                    </div>
                  )}
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                    {item.title}
                  </h4>
                  {item.badge && (
                    <span
                      className={`text-[9.5px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
                        item.badgeColor || "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>

                {/* Subordinate Muted 1-Sentence Definition */}
                <p className="text-xs text-slate-600 leading-relaxed font-normal pl-0.5 sm:pl-0">
                  {item.desc}
                </p>
              </div>
            );
          })}

          {/* Quiet Single-Line Footnote */}
          {footnote && (
            <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-400 font-normal">
              {footnote}
            </div>
          )}
        </div>

        {/* Bottom Tactile Action (Mobile Fast Dismiss) */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#073B2E] hover:bg-[#052C22] text-white font-bold text-xs shadow-xs active:scale-98 transition-all cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
