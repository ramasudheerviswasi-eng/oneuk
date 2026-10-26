"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLocation } from "@/context/LocationContext";
import { useCart } from "@/context/CartContext";
import { LocationModal } from "./LocationModal";
import { CartDrawer } from "./CartDrawer";
import {
  ShoppingBag,
  MapPin,
  ChevronDown,
  Store,
  Sparkles,
} from "lucide-react";

export function CustomerHeader() {
  const { location, radiusMiles } = useLocation();
  const { totalItemCount, grandTotal, setIsCartOpen } = useCart();
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo & Tagline */}
          <Link href="/" className="flex items-center gap-2 group flex-shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 to-blue-500 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-black tracking-tight text-blue-900 leading-none">
                  One<span className="text-blue-600">UK</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/50 hidden sm:inline-block">
                  Hyperlocal
                </span>
              </div>
              <p className="text-[10px] font-medium text-slate-500 hidden sm:block">
                Local Shops. Better Choices.
              </p>
            </div>
          </Link>

          {/* Location Selector Pill */}
          <button
            onClick={() => setIsLocationModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-200/70 text-slate-800 transition-colors max-w-[200px] sm:max-w-xs text-left"
          >
            <MapPin className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
            <div className="min-w-0">
              <span className="text-xs font-semibold block truncate leading-tight">
                {location ? location.label : "Detecting Location..."}
              </span>
              <span className="text-[10px] text-slate-500 block leading-none">
                Within {radiusMiles} mi radius
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 ml-0.5" />
          </button>

          {/* Right: Cart Button & Store Login */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <Link
              href="/store"
              className="hidden md:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              <Store className="w-3.5 h-3.5 text-slate-400" />
              <span>For Stores</span>
            </Link>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-sm hover:shadow-md transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">
                {totalItemCount > 0 ? `£${grandTotal.toFixed(2)}` : "Cart"}
              </span>

              {totalItemCount > 0 && (
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white text-blue-700 text-[11px] font-extrabold shadow-xs">
                  {totalItemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Location Modal & Cart Drawer */}
      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
      />
      <CartDrawer />
    </>
  );
}
