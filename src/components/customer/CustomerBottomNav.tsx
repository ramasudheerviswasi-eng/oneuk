"use client";

import React, { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { Home, ClipboardList, ShoppingBag, User, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface CustomerBottomNavProps {
  onOpenOrders: () => void;
  onOpenProfile: () => void;
  onTogglePortals: () => void;
  isPortalsOpen?: boolean;
}

export function CustomerBottomNav({
  onOpenOrders,
  onOpenProfile,
  onTogglePortals,
  isPortalsOpen = false,
}: CustomerBottomNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItemCount, grandTotal, setIsCartOpen } = useCart();
  const [hasRecentOrders, setHasRecentOrders] = useState(false);

  // Check if there are any recent orders stored locally for dot badge
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("oneuk_recent_orders");
        if (stored) {
          const list = JSON.parse(stored);
          setHasRecentOrders(Array.isArray(list) && list.length > 0);
        }
      } catch {
        // Fallback
      }
    }
  }, []);

  const isHome = pathname === "/";

  const handleHomeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isHome) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      router.push("/");
    }
  };

  const handleBasketClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsCartOpen(true);
  };

  const handleOrdersClick = (e: React.MouseEvent) => {
    e.preventDefault();
    onOpenOrders();
  };

  const handleProfileClick = (e: React.MouseEvent) => {
    e.preventDefault();
    onOpenProfile();
  };

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-lg md:hidden select-none"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      aria-label="Customer Navigation Bar"
    >
      <div className="grid grid-cols-4 max-w-md mx-auto h-16 items-center px-1">
        {/* TAB 1: HOME */}
        <button
          type="button"
          onClick={handleHomeClick}
          className={cn(
            "flex flex-col items-center justify-center gap-1 h-full py-1.5 rounded-2xl transition-all active:scale-95 cursor-pointer",
            isHome
              ? "text-[#073B2E] font-bold"
              : "text-slate-500 hover:text-slate-900 font-medium"
          )}
          aria-label="Home Feed"
        >
          <div className="relative flex items-center justify-center -translate-y-[0.5px]">
            <Home
              className={cn(
                "w-5 h-5 transition-transform",
                isHome ? "text-[#073B2E] scale-105 stroke-[2.5]" : "text-slate-400 stroke-2"
              )}
            />
          </div>
          <span className="text-[11px] leading-none tracking-tight">Home</span>
        </button>

        {/* TAB 2: ORDERS */}
        <button
          type="button"
          onClick={handleOrdersClick}
          className="flex flex-col items-center justify-center gap-1 h-full py-1.5 rounded-2xl transition-all active:scale-95 text-slate-500 hover:text-slate-900 font-medium cursor-pointer"
          aria-label="My Orders & Pickups"
        >
          <div className="relative flex items-center justify-center -translate-y-[0.5px]">
            <ClipboardList className="w-5 h-5 text-slate-400 stroke-2" />
            {hasRecentOrders && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#073B2E] ring-2 ring-white" />
            )}
          </div>
          <span className="text-[11px] leading-none tracking-tight">Orders</span>
        </button>

        {/* TAB 3: BASKET */}
        <button
          type="button"
          onClick={handleBasketClick}
          className={cn(
            "flex flex-col items-center justify-center gap-1 h-full py-1.5 rounded-2xl transition-all active:scale-95 cursor-pointer relative",
            totalItemCount > 0
              ? "text-[#073B2E] font-black"
              : "text-slate-500 hover:text-slate-900 font-medium"
          )}
          aria-label={`Basket with ${totalItemCount} items`}
        >
          <div className="relative flex items-center justify-center -translate-y-[0.5px]">
            <ShoppingBag
              className={cn(
                "w-5 h-5 transition-transform",
                totalItemCount > 0
                  ? "text-[#073B2E] scale-105 stroke-[2.5]"
                  : "text-slate-400 stroke-2"
              )}
            />
            {totalItemCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 inline-flex items-center justify-center min-w-[17px] h-[17px] px-1 rounded-full bg-[#073B2E] text-white text-[9px] font-black shadow-xs ring-2 ring-white">
                {totalItemCount}
              </span>
            )}
          </div>
          <span className="text-[11px] leading-none tracking-tight">
            {totalItemCount > 0 ? `£${grandTotal.toFixed(2)}` : "Basket"}
          </span>
        </button>

        {/* TAB 4: PROFILE & PORTALS (Optically Aligned Single Axis) */}
        <div className="relative flex items-center justify-center h-full">
          {/* Main button: User icon & Profile text centered strictly on the exact same axis */}
          <button
            type="button"
            onClick={handleProfileClick}
            className="flex flex-col items-center justify-center gap-1 w-full h-full py-1.5 text-slate-500 hover:text-slate-900 font-medium active:scale-95 transition-all cursor-pointer"
            aria-label="My Account Details"
          >
            <div className="relative flex items-center justify-center -translate-y-[0.5px]">
              <User className="w-5 h-5 text-slate-400 stroke-2" />
            </div>
            <span className="text-[11px] leading-none tracking-tight">Profile</span>
          </button>

          {/* Dedicated Arrow Button: Placed to the right side as an extra accessory */}
          <button
            type="button"
            data-portal-trigger="true"
            onClick={(e) => {
              e.stopPropagation();
              onTogglePortals();
            }}
            className={cn(
              "absolute right-1 sm:right-2 top-2.5 w-6 h-6 rounded-full flex items-center justify-center transition-all active:scale-90 cursor-pointer",
              isPortalsOpen
                ? "text-[#073B2E] bg-emerald-50"
                : "text-slate-400 hover:text-slate-800 hover:bg-slate-100/80"
            )}
            aria-label="Toggle portal options"
            title="Toggle portal options"
          >
            <ChevronUp
              className={cn(
                "w-3.5 h-3.5 stroke-[2.5] transition-transform duration-200",
                isPortalsOpen && "rotate-180"
              )}
            />
          </button>
        </div>
      </div>
    </nav>
  );
}
