"use client";

import React from "react";
import Link from "next/link";
import { logoutStoreOwner } from "../actions";
import { Store, LogOut, MapPin } from "lucide-react";
import { OneUKLogo } from "@/components/brand/OneUKLogo";

interface StoreHeaderProps {
  store: {
    id: string;
    name: string;
    postcode: string;
    status: string;
  };
}

export function StoreHeader({ store }: StoreHeaderProps) {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-2xs">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center active:scale-95 transition-transform shrink-0"
            aria-label="OneUK Home"
            title="Customer Storefront"
          >
            <OneUKLogo variant="icon" size="sm" />
          </Link>
          <div className="h-6 w-px bg-slate-200 hidden sm:block" />
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#073B2E] flex items-center justify-center text-white shadow-xs shrink-0">
            <Store className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
                {store.name}
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold capitalize bg-emerald-50 text-emerald-800 border border-emerald-200/60">
                {store.status}
              </span>
            </div>
            <div className="flex items-center gap-1 text-[11px] sm:text-xs text-slate-500">
              <MapPin className="w-3 h-3 text-slate-400" />
              <span>{store.postcode}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <form action={logoutStoreOwner}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
