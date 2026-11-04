"use client";

import React, { useState, useMemo, useEffect } from "react";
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
import { GetStartedModal } from "./GetStartedModal";
import { OneUKLogo } from "@/components/brand/OneUKLogo";
import {
  ShoppingBag,
  MapPin,
  ChevronDown,
  Store,
  HelpCircle,
  ClipboardList,
  User,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export function CustomerHeader() {
  const { location, radiusMiles } = useLocation();
  const { totalItemCount, grandTotal, setIsCartOpen } = useCart();
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isPortalsPopoverOpen, setIsPortalsPopoverOpen] = useState(false);
  const [isGetStartedOpen, setIsGetStartedOpen] = useState(false);

  // Automatically trigger Get Started onboarding for first-time visitors
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const hasOnboarded = localStorage.getItem("oneuk_onboarded_v1");
        if (!hasOnboarded) {
          setIsGetStartedOpen(true);
        }
      } catch {
        // Fallback
      }
    }
  }, []);

  // Natural area/city name for top bar outside (e.g. "London", "Manchester", "Birmingham")
  const displayLocation = useMemo(() => {
    if (!location) return "Set Location";
    if (location.label) {
      // 1. Remove parenthetical postcodes like "(SW1A)" or "(SW1A 1AA)"
      const clean = location.label.replace(/\s*\([A-Z0-9\s]+\)/i, "").trim();
      // 2. If it mentions London anywhere (e.g. "Westminster, London"), show "London"
      if (clean.toLowerCase().includes("london")) {
        return "London";
      }
      // 3. For other UK areas (e.g. "Manchester", "Birmingham"), take the primary town/city name
      const parts = clean.split(",").map((p) => p.trim()).filter(Boolean);
      if (parts.length > 0) {
        return parts[0];
      }
    }
    return "London";
  }, [location]);

  return (
    <>
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/60 rounded-b-[24px] sm:rounded-b-[32px] shadow-sm sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-5 h-11 sm:h-12 flex items-center justify-between gap-3">
          {/* Logo (3D Swirl with Gold ONEUK text matching reference) */}
          <Link
            href="/"
            className="flex items-center flex-shrink-0 active:scale-98 transition-transform"
            aria-label="OneUK Home"
          >
            <div className="sm:hidden">
              <OneUKLogo size="sm" showTagline={false} />
            </div>
            <div className="hidden sm:block">
              <OneUKLogo size="sm" showTagline={false} />
            </div>
          </Link>

          {/* Location Selector: Minimalist '📍 London' matching reference on white background */}
          <button
            onClick={() => setIsLocationModalOpen(true)}
            className="flex items-center gap-1.5 h-8 px-2.5 rounded-xl text-slate-800 hover:text-[#073B2E] hover:bg-[#F3F5F3] transition-colors active:scale-95 flex-shrink-0 cursor-pointer ml-auto md:ml-0 border border-transparent hover:border-slate-200/80"
            aria-label={`Location: ${location?.label || "Set Location"}`}
            title={`Active location: ${location?.label || "Set Location"} (Click to edit)`}
          >
            <MapPin className="w-3.5 h-3.5 text-[#073B2E] flex-shrink-0 -translate-y-[0.5px]" />
            <span className="text-xs font-bold text-[#073B2E] leading-none">
              {displayLocation}
            </span>
            <ChevronDown className="w-3 h-3 text-slate-400 flex-shrink-0" />
          </button>

          {/* Right Actions: Desktop Only (Mobile navigates via tactile CustomerBottomNav) */}
          <div className="hidden md:flex items-center gap-1.5 flex-shrink-0">
            {/* Get Started / Welcome Experience Trigger */}
            <button
              onClick={() => setIsGetStartedOpen(true)}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xl text-xs font-bold text-[#071F18] bg-[#A3E635]/20 hover:bg-[#A3E635]/30 border border-[#A3E635]/40 transition-colors cursor-pointer active:scale-95"
              title="Welcome & Experience Switcher"
            >
              <Sparkles className="w-3.5 h-3.5 text-lime-700" />
              <span>Get Started</span>
            </button>

            {/* How it works modal trigger */}
            <button
              onClick={() => setIsAboutModalOpen(true)}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-[#073B2E] hover:bg-[#F3F5F3] transition-colors cursor-pointer"
              title="How OneUK works"
            >
              <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
              <span>How it works</span>
            </button>

            {/* Customer Orders Modal Trigger */}
            <button
              onClick={() => setIsOrdersModalOpen(true)}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-[#073B2E] hover:bg-[#F3F5F3] transition-colors cursor-pointer"
              title="My Orders & Pickups"
            >
              <ClipboardList className="w-3.5 h-3.5 text-slate-400" />
              <span>Orders</span>
            </button>

            {/* Store Portal Link */}
            <Link
              href="/store"
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-[#073B2E] hover:bg-[#F3F5F3] transition-colors whitespace-nowrap"
              title="Store Partner Portal"
            >
              <Store className="w-3.5 h-3.5 text-slate-400" />
              <span>For Stores</span>
            </Link>

            {/* Admin Portal Link */}
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-[#073B2E] hover:bg-[#F3F5F3] transition-colors whitespace-nowrap"
              title="Admin Dashboard"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
              <span>Admin</span>
            </Link>

            {/* Customer Account Trigger */}
            <button
              onClick={() => setIsProfileModalOpen(true)}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-[#073B2E] hover:bg-[#F3F5F3] transition-colors cursor-pointer"
              title="My Account Details"
            >
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span>Profile</span>
            </button>

            {/* Tactile Basket Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center justify-center gap-1.5 h-8 px-3 rounded-xl bg-[#073B2E] hover:bg-[#052C22] text-white font-bold text-xs shadow-2xs hover:shadow-xs transition-all active:scale-95 cursor-pointer flex-shrink-0"
              aria-label="View Shopping Basket"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>
                {totalItemCount > 0 ? `£${grandTotal.toFixed(2)}` : "Basket"}
              </span>

              {totalItemCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[16px] h-[16px] px-1 rounded-full bg-[#C5A059] text-[#073B2E] text-[9.5px] font-black shadow-xs">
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
        onOpenGetStarted={() => {
          setIsAboutModalOpen(false);
          setIsGetStartedOpen(true);
        }}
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

      {/* Welcome / Get Started Experience Modal */}
      <GetStartedModal
        isOpen={isGetStartedOpen}
        onClose={() => setIsGetStartedOpen(false)}
      />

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
