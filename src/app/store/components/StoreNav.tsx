"use client";

import React, { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Package, ShoppingBag, Store, QrCode } from "lucide-react";
import { cn } from "@/lib/utils";

interface StoreNavProps {
  storeId?: string;
}

export function StoreNav({}: StoreNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>("inventory");

  // Keep active tab in sync with window.location.hash or pathname
  useEffect(() => {
    const syncActiveTab = () => {
      const hash = window.location.hash.replace("#", "");
      if (["inventory", "orders", "verify", "profile"].includes(hash)) {
        setActiveTab(hash);
      } else if (pathname === "/store/orders") {
        setActiveTab("orders");
      } else if (pathname.startsWith("/store/verify")) {
        setActiveTab("verify");
      } else if (pathname === "/store/profile") {
        setActiveTab("profile");
      } else {
        setActiveTab("inventory");
      }
    };

    syncActiveTab();
    window.addEventListener("hashchange", syncActiveTab);
    return () => window.removeEventListener("hashchange", syncActiveTab);
  }, [pathname]);

  const navItems = [
    {
      id: "inventory",
      label: "Inventory",
      fullLabel: "Inventory",
      icon: Package,
    },
    {
      id: "orders",
      label: "Orders",
      fullLabel: "Orders",
      icon: ShoppingBag,
    },
    {
      id: "verify",
      label: "Scan",
      fullLabel: "Scan QR",
      icon: QrCode,
    },
    {
      id: "profile",
      label: "Store",
      fullLabel: "Store",
      icon: Store,
    },
  ];

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    if (pathname === "/store") {
      window.location.hash = tabId;
    } else {
      router.push(`/store#${tabId}`);
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200/90 z-40 shadow-lg md:static md:border-t-0 md:bg-transparent md:max-w-5xl md:mx-auto md:px-4 md:mb-6 md:shadow-none">
      <div className="grid grid-cols-4 max-w-md mx-auto h-16 items-center px-1 md:flex md:justify-start md:gap-2 md:h-auto md:max-w-none md:p-0">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={cn(
                "flex flex-col items-center justify-center gap-1 h-full py-1 rounded-xl transition-all active:scale-95 text-center min-w-0 select-none cursor-pointer",
                "md:flex-row md:gap-2 md:px-4 md:py-2 md:h-10",
                isActive
                  ? "text-[#0B8E3B] font-bold md:bg-emerald-50 md:text-[#0B8E3B]"
                  : "text-slate-500 hover:text-slate-900 md:hover:bg-slate-100 font-medium"
              )}
            >
              <div className="relative flex items-center justify-center">
                <Icon
                  className={cn(
                    "w-5 h-5 md:w-4 h-4 flex-shrink-0 transition-transform",
                    isActive ? "scale-105 text-[#0B8E3B]" : "text-slate-400"
                  )}
                />
                {/* Active dot indicator on mobile */}
                {isActive && (
                  <span className="w-1 h-1 rounded-full bg-[#0B8E3B] absolute -bottom-1 left-1/2 -translate-x-1/2 md:hidden" />
                )}
              </div>

              {/* Single-line label: short on mobile, full on desktop */}
              <span className="text-[10px] md:text-sm font-semibold tracking-tight block md:hidden leading-none mt-0.5">
                {item.label}
              </span>
              <span className="hidden md:inline text-xs font-semibold">
                {item.fullLabel}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
