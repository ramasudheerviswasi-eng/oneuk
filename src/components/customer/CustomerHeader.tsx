"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLocation } from "@/context/LocationContext";
import { useCart } from "@/context/CartContext";
import { LocationModal } from "./LocationModal";
import { CartDrawer } from "./CartDrawer";
import { OneUKLogo } from "@/components/brand/OneUKLogo";
import {
  ShoppingBag,
  MapPin,
  ChevronDown,
  Store,
} from "lucide-react";

export function CustomerHeader() {
  const { location, radiusMiles } = useLocation();
  const { totalItemCount, grandTotal, setIsCartOpen } = useCart();
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Official OneUK Logo with Leaf & "One You Know." Tagline */}
          <Link href="/" className="flex items-center gap-2 group flex-shrink-0">
            <OneUKLogo showTagline size="md" />
          </Link>

          {/* Location Selector Pill */}
          <button
            onClick={() => setIsLocationModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F2F4F7] hover:bg-slate-200/80 border border-slate-200/80 text-slate-800 transition-colors max-w-[190px] sm:max-w-xs text-left"
          >
            <MapPin className="w-3.5 h-3.5 text-[#0B8E3B] flex-shrink-0" />
            <div className="min-w-0">
              <span className="text-xs font-bold text-[#0F2747] block truncate leading-tight">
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
              className="hidden md:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-[#0F2747] hover:bg-[#F2F4F7] transition-colors"
            >
              <Store className="w-3.5 h-3.5 text-slate-500" />
              <span>For Stores</span>
            </Link>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B8E3B] hover:bg-[#087531] text-white font-bold text-xs shadow-sm hover:shadow-md transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">
                {totalItemCount > 0 ? `£${grandTotal.toFixed(2)}` : "Basket"}
              </span>

              {totalItemCount > 0 && (
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white text-[#0B8E3B] text-[11px] font-black shadow-xs">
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
