"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLocation } from "@/context/LocationContext";
import { useCart } from "@/context/CartContext";
import { LocationModal } from "./LocationModal";
import { CartDrawer } from "./CartDrawer";
import { AboutModal } from "./AboutModal";
import { OneUKLogo } from "@/components/brand/OneUKLogo";
import {
  ShoppingBag,
  MapPin,
  ChevronDown,
  Store,
  HelpCircle,
} from "lucide-react";

export function CustomerHeader() {
  const { location, radiusMiles } = useLocation();
  const { totalItemCount, grandTotal, setIsCartOpen } = useCart();
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-5xl mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo: Mobile renders compact sm logo; Desktop renders md logo */}
          <Link href="/" className="flex items-center flex-shrink-0 active:scale-98 transition-transform">
            <div className="sm:hidden">
              <OneUKLogo size="sm" showTagline={false} />
            </div>
            <div className="hidden sm:block">
              <OneUKLogo size="md" showTagline={true} />
            </div>
          </Link>

          {/* Location Selector Pill (Apple/Deliveroo Optical Ergonomics) */}
          <button
            onClick={() => setIsLocationModalOpen(true)}
            className="flex items-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3 rounded-full bg-[#F2F4F7] hover:bg-slate-200/80 border border-slate-200/90 text-slate-800 transition-all active:scale-95 flex-1 min-w-0 max-w-[210px] sm:max-w-xs text-left cursor-pointer shadow-2xs"
          >
            <div className="w-5 h-5 rounded-full bg-emerald-100/80 flex items-center justify-center flex-shrink-0 -translate-y-[0.5px]">
              <MapPin className="w-3 h-3 text-[#0B8E3B]" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[11px] sm:text-xs font-bold text-[#0F2747] block truncate leading-tight">
                {location ? location.label : "Set Location"}
              </span>
              <span className="text-[9px] sm:text-[10px] text-slate-500 hidden sm:block leading-none">
                Within {radiusMiles} mi radius
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 ml-0.5" />
          </button>

          {/* Right Actions: How it works + For Stores + Basket */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            {/* How it works info modal trigger (Desktop header / accessible on larger screens) */}
            <button
              onClick={() => setIsAboutModalOpen(true)}
              className="hidden md:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold text-slate-600 hover:text-[#0F2747] hover:bg-[#F2F4F7] transition-colors cursor-pointer"
              title="How OneUK works"
            >
              <HelpCircle className="w-4 h-4 text-slate-400" />
              <span>How it works</span>
            </button>

            <Link
              href="/store"
              className="hidden lg:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold text-slate-600 hover:text-[#0F2747] hover:bg-[#F2F4F7] transition-colors"
            >
              <Store className="w-3.5 h-3.5 text-slate-400" />
              <span>For Stores</span>
            </Link>

            {/* Tactile Basket Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center justify-center gap-2 h-9 sm:h-10 px-3 sm:px-4 rounded-xl bg-[#0B8E3B] hover:bg-[#087531] text-white font-bold text-xs shadow-2xs hover:shadow-xs transition-all active:scale-95 cursor-pointer flex-shrink-0"
              aria-label="View Shopping Basket"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">
                {totalItemCount > 0 ? `£${grandTotal.toFixed(2)}` : "Basket"}
              </span>

              {totalItemCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-white text-[#0B8E3B] text-[10px] font-black shadow-xs">
                  {totalItemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Location Modal, Cart Drawer & About Modal */}
      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
      />
      <AboutModal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
      />
      <CartDrawer />
    </>
  );
}
