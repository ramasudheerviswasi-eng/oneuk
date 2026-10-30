"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useLocation } from "@/context/LocationContext";
import { useCart } from "@/context/CartContext";
import { LocationModal } from "./LocationModal";
import { CartDrawer } from "./CartDrawer";
import { AboutModal } from "./AboutModal";
import { OrdersModal } from "./OrdersModal";
import { CustomerProfileModal } from "./CustomerProfileModal";
import { MetaPortalsPopover } from "./MetaPortalsPopover";
import { CustomerBottomNav } from "./CustomerBottomNav";
import { OneUKLogo } from "@/components/brand/OneUKLogo";
import {
  ShoppingBag,
  MapPin,
  ChevronDown,
  Store,
  HelpCircle,
  ClipboardList,
  User,
} from "lucide-react";

export function CustomerHeader() {
  const { location, radiusMiles } = useLocation();
  const { totalItemCount, grandTotal, setIsCartOpen } = useCart();
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isPortalsPopoverOpen, setIsPortalsPopoverOpen] = useState(false);

  // Ultra-minimal, high-signal location pill (prominently displays active UK postcode or area)
  const displayLocation = useMemo(() => {
    if (!location) return "Set Location";
    if (location.postcode) return location.postcode;
    if (location.label) {
      const primary = location.label.split(",")[0].trim();
      const firstWord = primary.split(" ")[0].trim();
      return firstWord || primary;
    }
    return "Set Location";
  }, [location]);

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#073B2E] border-b border-[#052C22]/80">
        <div className="max-w-5xl mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-4">
          {/* Logo (White on Green background) */}
          <Link
            href="/"
            className="flex items-center flex-shrink-0 active:scale-98 transition-transform"
            aria-label="OneUK Home"
          >
            <div className="sm:hidden">
              <OneUKLogo variant="white" size="sm" showTagline={false} />
            </div>
            <div className="hidden sm:block">
              <OneUKLogo variant="white" size="md" showTagline={false} />
            </div>
          </Link>

          {/* Location Selector: High-contrast white/gold pill on dark green */}
          <button
            onClick={() => setIsLocationModalOpen(true)}
            className="flex items-center gap-1.5 h-9 px-3 rounded-xl text-white bg-white/10 hover:bg-white/20 transition-colors active:scale-95 flex-shrink-0 cursor-pointer ml-auto md:ml-0 border border-white/10 backdrop-blur-xs"
            aria-label={`Location: ${location?.label || "Set Location"}`}
            title={`Active location: ${location?.label || "Set Location"} (Click to edit)`}
          >
            <MapPin className="w-4 h-4 text-[#C5A059] flex-shrink-0 -translate-y-[0.5px]" />
            <span className="text-xs font-bold text-white leading-none">
              {displayLocation}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-white/70 flex-shrink-0" />
          </button>

          {/* Right Actions: Desktop Only (Mobile navigates via tactile CustomerBottomNav) */}
          <div className="hidden md:flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            {/* How it works modal trigger */}
            <button
              onClick={() => setIsAboutModalOpen(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="How OneUK works"
            >
              <HelpCircle className="w-4 h-4 text-white/60" />
              <span>How it works</span>
            </button>

            {/* Customer Orders Modal Trigger */}
            <button
              onClick={() => setIsOrdersModalOpen(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="My Orders & Pickups"
            >
              <ClipboardList className="w-4 h-4 text-white/60" />
              <span>Orders</span>
            </button>

            {/* Store Portal Link */}
            <Link
              href="/store"
              className="hidden lg:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Store className="w-3.5 h-3.5 text-white/60" />
              <span>For Stores</span>
            </Link>

            {/* Customer Account Trigger */}
            <button
              onClick={() => setIsProfileModalOpen(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="My Account Details"
            >
              <User className="w-4 h-4 text-white/60" />
              <span>Profile</span>
            </button>

            {/* Tactile Basket Button (Gold Brand Accent) */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center justify-center gap-2 h-9 sm:h-10 px-3 sm:px-4 rounded-xl bg-[#C5A059] hover:bg-[#B38F48] text-[#073B2E] font-black text-xs shadow-md transition-all active:scale-95 cursor-pointer flex-shrink-0"
              aria-label="View Shopping Basket"
            >
              <ShoppingBag className="w-4 h-4 text-[#073B2E]" />
              <span>
                {totalItemCount > 0 ? `£${grandTotal.toFixed(2)}` : "Basket"}
              </span>

              {totalItemCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#073B2E] text-white text-[10px] font-black shadow-xs">
                  {totalItemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Customer Modals & Drawers */}
      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
      />
      <AboutModal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
      />
      <OrdersModal
        isOpen={isOrdersModalOpen}
        onClose={() => setIsOrdersModalOpen(false)}
      />
      <CustomerProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />
      <CartDrawer />

      {/* Meta-Style Floating Portals Popover */}
      <MetaPortalsPopover
        isOpen={isPortalsPopoverOpen}
        onClose={() => setIsPortalsPopoverOpen(false)}
      />

      {/* Mobile-first 4-Tab Bottom Navigation Bar */}
      <CustomerBottomNav
        onOpenOrders={() => setIsOrdersModalOpen(true)}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onTogglePortals={() => setIsPortalsPopoverOpen((prev) => !prev)}
        isPortalsOpen={isPortalsPopoverOpen}
      />
    </>
  );
}
