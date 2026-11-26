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
  Compass,
  X,
} from "lucide-react";

export function CustomerHeader() {
  const { location, radiusMiles } = useLocation();
  const { totalItemCount, grandTotal, setIsCartOpen } = useCart();
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isDiscoverModalOpen, setIsDiscoverModalOpen] = useState(false);
  const [isPortalsPopoverOpen, setIsPortalsPopoverOpen] = useState(false);
  const [isGetStartedOpen, setIsGetStartedOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");

  // Load customer first name from saved profile + onboarding check
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const storedProfile = localStorage.getItem("oneuk_customer_profile");
        if (storedProfile) {
          const parsed = JSON.parse(storedProfile);
          if (parsed?.name) {
            setCustomerName(String(parsed.name).trim().split(/\s+/)[0]);
          }
        }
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
        <div className="max-w-5xl mx-auto px-3.5 sm:px-5 h-14 sm:h-14 flex items-center justify-between gap-3">
          {/* Mobile Left: Welcome, [Name] + Location directly underneath */}
          <div className="flex flex-col justify-center min-w-0 md:hidden">
            <span className="text-[15px] font-black text-[#073B2E] leading-tight truncate">
              {customerName ? `Welcome, ${customerName}` : "Welcome"}
            </span>
            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              className="inline-flex items-center gap-1 text-slate-600 hover:text-[#073B2E] transition-colors active:scale-95 cursor-pointer w-fit mt-0.5"
              aria-label={`Location: ${location?.label || "Set Location"}`}
            >
              <MapPin className="w-3 h-3 text-[#073B2E] flex-shrink-0" />
              <span className="text-[11px] font-bold text-slate-700 leading-none">
                {displayLocation}
              </span>
              <ChevronDown className="w-3 h-3 text-slate-400 flex-shrink-0" />
            </button>
          </div>

          {/* Mobile Right: Cart Icon Button */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="md:hidden relative flex items-center justify-center w-10 h-10 rounded-full hover:bg-slate-100 text-[#073B2E] transition-all active:scale-95 cursor-pointer flex-shrink-0"
            aria-label={`View Shopping Basket (${totalItemCount} items)`}
          >
            <ShoppingBag className="w-5 h-5 stroke-[2.2]" />
            {totalItemCount > 0 && (
              <span className="absolute top-1 right-1 inline-flex items-center justify-center min-w-[17px] h-[17px] px-1 rounded-full bg-[#073B2E] text-white text-[9px] font-black ring-2 ring-white">
                {totalItemCount}
              </span>
            )}
          </button>

          {/* Desktop Logo */}
          <Link
            href="/"
            className="hidden md:flex items-center flex-shrink-0 active:scale-95 transition-transform"
            aria-label="OneUK Home"
          >
            <OneUKLogo variant="icon" size="md" />
          </Link>

          {/* Desktop Location Selector */}
          <button
            onClick={() => setIsLocationModalOpen(true)}
            className="hidden md:flex items-center gap-1.5 h-8 px-2.5 rounded-xl text-slate-800 hover:text-[#073B2E] hover:bg-[#F3F5F3] transition-colors active:scale-95 flex-shrink-0 cursor-pointer border border-transparent hover:border-slate-200/80"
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
        onSaved={(profile) => {
          setCustomerName(profile?.name ? String(profile.name).trim().split(/\s+/)[0] : "");
        }}
      />
      <CartDrawer />

      {/* Discover Coming Soon Modal */}
      {isDiscoverModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setIsDiscoverModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Discover"
        >
          <div
            className="w-full sm:max-w-sm bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-slate-200/80 space-y-4 animate-in slide-in-from-bottom-4 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto sm:hidden -mt-2 mb-2" />
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200/70 flex items-center justify-center text-[#073B2E]">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-black text-[#073B2E] leading-tight">
                    Discover
                  </h2>
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full mt-0.5">
                    Coming Soon
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDiscoverModalOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                aria-label="Close Discover"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Curated local finds, trending deals, and nearby store spotlights are launching here soon.
            </p>
            <button
              type="button"
              onClick={() => setIsDiscoverModalOpen(false)}
              className="w-full h-10 rounded-xl bg-[#073B2E] hover:bg-[#052C22] text-white text-xs font-bold transition-all active:scale-95 cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}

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
        onOpenDiscover={() => setIsDiscoverModalOpen(true)}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onTogglePortals={() => setIsPortalsPopoverOpen((prev) => !prev)}
        isPortalsOpen={isPortalsPopoverOpen}
        isDiscoverOpen={isDiscoverModalOpen}
      />
    </>
  );
}
