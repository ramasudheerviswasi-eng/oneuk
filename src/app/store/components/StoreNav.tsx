"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Package, ShoppingBag, Store, QrCode, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface StoreNavProps {
  storeId?: string;
}

export function StoreNav({}: StoreNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  const navItems = [
    {
      label: "Stock",
      fullLabel: "Inventory Shelf",
      href: "/store/inventory",
      icon: Package,
      active: pathname === "/store/inventory" || pathname === "/store",
    },
    {
      label: "Orders",
      fullLabel: "Pickup Orders",
      href: "/store/orders",
      icon: ShoppingBag,
      active: pathname.startsWith("/store/orders"),
    },
    {
      label: "Scan QR",
      fullLabel: "Till & Scanner",
      href: "/store/verify",
      icon: QrCode,
      active: pathname.startsWith("/store/verify"),
    },
    {
      label: "Store",
      fullLabel: "Store Details",
      href: "/store/profile",
      icon: Store,
      active: pathname.startsWith("/store/profile"),
    },
  ];

  const handleNavClick = (href: string, e: React.MouseEvent) => {
    if (pathname === href) return;
    setPendingHref(href);
    startTransition(() => {
      router.push(href);
    });
  };

  // Reset pending state once navigation completes
  React.useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200/90 z-40 shadow-lg md:static md:border-t-0 md:bg-transparent md:max-w-5xl md:mx-auto md:px-4 md:mb-6 md:shadow-none">
      {/* Top subtle loading indicator if navigating */}
      {isPending && (
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-[#0B8E3B] animate-pulse md:hidden" />
      )}

      {/* Grid container: 4 perfectly symmetrical columns on mobile */}
      <div className="grid grid-cols-4 max-w-md mx-auto h-16 items-center px-1 md:flex md:justify-start md:gap-2 md:h-auto md:max-w-none md:p-0">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.active || pendingHref === item.href;
          const isTargetPending = isPending && pendingHref === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={(e) => handleNavClick(item.href, e)}
              className={cn(
                "flex flex-col items-center justify-center gap-1 h-full py-1 rounded-xl transition-all active:scale-95 text-center min-w-0 select-none",
                "md:flex-row md:gap-2 md:px-4 md:py-2 md:h-10",
                isActive
                  ? "text-[#0B8E3B] font-bold md:bg-emerald-50 md:text-[#0B8E3B]"
                  : "text-slate-500 hover:text-slate-900 md:hover:bg-slate-100 font-medium"
              )}
            >
              <div className="relative flex items-center justify-center">
                {isTargetPending ? (
                  <Loader2 className="w-5 h-5 md:w-4 h-4 animate-spin text-[#0B8E3B]" />
                ) : (
                  <Icon
                    className={cn(
                      "w-5 h-5 md:w-4 h-4 flex-shrink-0 transition-transform",
                      isActive ? "scale-105" : "text-slate-400"
                    )}
                  />
                )}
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
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
