"use client";

import React, { useState } from "react";
import {
  Store,
  CheckCircle,
  Package,
  ShoppingBag,
  Users,
  TrendingUp,
  RefreshCw,
  Clock,
  Info,
} from "lucide-react";
import type { AdminSummaryData } from "../actions";
import { ContextualInfoSheet } from "@/components/common/ContextualInfoSheet";

interface AdminMetricsBarProps {
  summary: AdminSummaryData;
  isRefreshing: boolean;
  onRefresh: () => void;
  lastUpdated?: Date;
}

export function AdminMetricsBar({
  summary,
  isRefreshing,
  onRefresh,
  lastUpdated,
}: AdminMetricsBarProps) {
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  return (
    <div className="space-y-3">
      {/* Top Telemetry Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-bold text-slate-700 tracking-tight">
            Marketplace Overview
          </span>
          <button
            type="button"
            onClick={() => setIsInfoOpen(true)}
            className="w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-800 hover:bg-slate-200/60 transition-all active:scale-90 cursor-pointer"
            aria-label="Marketplace metrics guide"
            title="What do these metrics mean?"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
          {lastUpdated && (
            <span className="text-[10px] text-slate-400 font-mono hidden sm:inline flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400 inline" />
              {lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </span>
          )}
        </div>

        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition-all active:scale-95 disabled:opacity-60 cursor-pointer"
          title="Refresh metrics"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${isRefreshing ? "animate-spin" : ""}`} />
          <span>{isRefreshing ? "Syncing..." : "Sync Live"}</span>
        </button>
      </div>

      {/* 6 Responsive KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Total Stores */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-600 text-xs font-semibold">
            <div className="flex items-center gap-1.5">
              <Store className="w-4 h-4 text-[#073B2E]" />
              <span>Stores</span>
            </div>
            {summary.pendingStores > 0 && (
              <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                {summary.pendingStores} pend
              </span>
            )}
          </div>
          <p className="text-2xl font-black text-slate-900 mt-1">{summary.totalStores}</p>
        </div>

        {/* Active Stores */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all">
          <div className="flex items-center gap-1.5 text-emerald-700 text-xs font-semibold">
            <CheckCircle className="w-4 h-4 text-[#073B2E]" />
            <span>Active</span>
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-1">{summary.activeStores}</p>
        </div>

        {/* Master Catalog SKUs */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all">
          <div className="flex items-center gap-1.5 text-slate-600 text-xs font-semibold">
            <Package className="w-4 h-4 text-slate-700" />
            <span>Catalog SKUs</span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-1">{summary.masterSkus}</p>
        </div>

        {/* Total Orders */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all">
          <div className="flex items-center gap-1.5 text-slate-600 text-xs font-semibold">
            <ShoppingBag className="w-4 h-4 text-slate-700" />
            <span>Orders</span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-1">{summary.totalOrders}</p>
        </div>

        {/* Shoppers */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all">
          <div className="flex items-center gap-1.5 text-slate-600 text-xs font-semibold">
            <Users className="w-4 h-4 text-slate-700" />
            <span>Shoppers</span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-1">{summary.uniqueShoppers}</p>
        </div>

        {/* GMV Volume */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all">
          <div className="flex items-center gap-1.5 text-slate-600 text-xs font-semibold">
            <TrendingUp className="w-4 h-4 text-[#073B2E]" />
            <span>GMV volume</span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-1">
            £{Number(summary.totalGmv || 0).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Metrics Explanation Sheet (Instagram Geometry) */}
      <ContextualInfoSheet
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
        title="Marketplace Overview Guide"
        subtitle="How key platform performance metrics are calculated"
        items={[
          {
            title: "Stores",
            badge: "Network",
            badgeColor: "bg-slate-100 text-slate-700",
            icon: Store,
            desc: "Total local independent shops registered on the platform, including pending KYC verifications.",
          },
          {
            title: "Active Stores",
            badge: "Live on Search",
            badgeColor: "bg-emerald-100 text-emerald-800",
            icon: CheckCircle,
            desc: "Verified stores currently published and discoverable to nearby customers in local radius search.",
          },
          {
            title: "Catalog SKUs",
            badge: "Master Products",
            badgeColor: "bg-indigo-100 text-indigo-800",
            icon: Package,
            desc: "Universal grocery items with verified imagery and pack sizes available for shops to stock.",
          },
          {
            title: "Orders",
            badge: "Fulfillment",
            badgeColor: "bg-amber-100 text-amber-800",
            icon: ShoppingBag,
            desc: "Customer checkout batches requiring store collection packing or courier doorstep dispatch.",
          },
          {
            title: "Shoppers",
            badge: "Accounts",
            badgeColor: "bg-blue-100 text-blue-800",
            icon: Users,
            desc: "Unique customer mobile numbers and profiles that have placed or saved pickup orders.",
          },
          {
            title: "GMV Volume",
            badge: "Gross Volume",
            badgeColor: "bg-emerald-100 text-emerald-800",
            icon: TrendingUp,
            desc: "Cumulative gross merchandise transaction value processed across all store orders on OneUK.",
          },
        ]}
        footnote="- scalar aggregates are computed directly in PostgreSQL and refresh in 0ms on Sync Live."
      />
    </div>
  );
}
