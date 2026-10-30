"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { Store, ShieldCheck, Truck, Lock } from "lucide-react";

interface MetaPortalsPopoverProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MetaPortalsPopover({ isOpen, onClose }: MetaPortalsPopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);

  // Close on outside click or ESC, ignoring clicks on the trigger button itself
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('[data-portal-trigger="true"]')) {
        // Let the trigger button toggle state cleanly without conflict
        return;
      }
      if (popoverRef.current && !popoverRef.current.contains(target as Node)) {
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
    <>
      {/* Invisible backdrop to capture clicks outside bottom nav */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 bg-black/5 md:hidden"
        style={{ bottom: "64px" }}
        aria-hidden="true"
      />

      {/* Floating White Popover Matching OneUK Design System */}
      <div
        ref={popoverRef}
        className="fixed bottom-20 right-3 z-50 w-48 bg-white/98 backdrop-blur-md text-slate-800 rounded-2xl shadow-xl p-1.5 border border-slate-200/90 animate-in fade-in zoom-in-95 duration-150 select-none"
        role="menu"
        aria-label="Portal Options"
      >
        {/* 1. Store Partner */}
        <Link
          href="/store"
          onClick={onClose}
          className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-800 hover:text-slate-900 hover:bg-slate-50 transition-colors active:scale-98"
          role="menuitem"
        >
          <div className="w-7 h-7 rounded-lg bg-[#E8F5E9] text-[#073B2E] border border-emerald-200/60 flex items-center justify-center flex-shrink-0">
            <Store className="w-4 h-4" />
          </div>
          <span>Store Partner</span>
        </Link>

        {/* 2. Admin Portal */}
        <Link
          href="/admin"
          onClick={onClose}
          className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-800 hover:text-slate-900 hover:bg-slate-50 transition-colors active:scale-98"
          role="menuitem"
        >
          <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <span>Admin Portal</span>
        </Link>

        {/* 3. Delivery Partner (Locked) */}
        <div
          className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold text-slate-800 hover:bg-slate-50 transition-colors cursor-not-allowed select-none"
          title="Delivery Partner Mode unlocks in Phase 2"
          role="menuitem"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center flex-shrink-0">
              <Truck className="w-4 h-4" />
            </div>
            <span>Delivery Partner</span>
          </div>
          <Lock className="w-3.5 h-3.5 text-slate-400" />
        </div>
      </div>
    </>
  );
}
