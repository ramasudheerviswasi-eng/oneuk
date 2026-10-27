"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Package, ShoppingBag, Store, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface StoreNavProps {
  storeId: string;
}

export function StoreNav({ storeId }: StoreNavProps) {
  const pathname = usePathname();

  const navItems = [
    {
      label: "Inventory Shelf",
      href: "/store/inventory",
      icon: Package,
      active: pathname === "/store/inventory" || pathname === "/store",
    },
    {
      label: "Pickup Orders",
      href: "/store/orders",
      icon: ShoppingBag,
      active: pathname.startsWith("/store/orders"),
    },
    {
      label: "Counter Till",
      href: "/store/verify",
      icon: ShieldCheck,
      active: pathname.startsWith("/store/verify"),
    },
    {
      label: "Store Details",
      href: "/store/profile",
      icon: Store,
      active: pathname.startsWith("/store/profile"),
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-30 md:static md:border-t-0 md:bg-transparent md:max-w-5xl md:mx-auto md:px-4 md:mb-6">
      <div className="flex justify-around md:justify-start md:gap-2 max-w-md mx-auto md:max-w-none py-2 md:py-0">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col md:flex-row items-center gap-1 md:gap-2 px-4 py-1.5 md:py-2 md:px-4 rounded-xl text-xs md:text-sm font-medium transition-colors",
                item.active
                  ? "text-[#0B8E3B] md:bg-emerald-50 md:text-[#0B8E3B] font-bold"
                  : "text-slate-500 hover:text-slate-900 md:hover:bg-slate-100 font-medium"
              )}
            >
              <Icon className="w-5 h-5 md:w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
