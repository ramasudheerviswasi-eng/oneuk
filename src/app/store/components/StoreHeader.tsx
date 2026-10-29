"use client";

import React from "react";
import Link from "next/link";
import { logoutStoreOwner } from "../actions";
import { Store, LogOut, MapPin } from "lucide-react";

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
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0B8E3B] flex items-center justify-center text-white shadow-xs">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900 leading-tight">
                {store.name}
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold capitalize bg-emerald-50 text-emerald-800 border border-emerald-200/60">
                {store.status}
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-500">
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
