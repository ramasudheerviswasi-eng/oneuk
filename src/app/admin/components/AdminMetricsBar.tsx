"use client";

import React from "react";
import {
  Store,
  CheckCircle,
  Package,
  ShoppingBag,
  Users,
  TrendingUp,
  RefreshCw,
  Clock,
} from "lucide-react";
import type { AdminSummaryData } from "../actions";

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
            Marketplace Telemetry
          </span>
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
          title="Refresh current module & telemetry"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${isRefreshing ? "animate-spin" : ""}`} />
          <span>{isRefreshing ? "Syncing..." : "Sync Live"}</span>
        </button>
      </div>

      {/* 6 Responsive KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Total Stores */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <div className="flex items-center gap-1.5">
              <Store className="w-4 h-4 text-[#0B8E3B]" />
              <span>Stores</span>
            </div>
            {summary.pendingStores > 0 && (
              <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-1.5 py-0.2 rounded-full">
                {summary.pendingStores} pend
              </span>
            )}
          </div>
          <p className="text-2xl font-black text-[#0F2747] mt-1">{summary.totalStores}</p>
        </div>

        {/* Active Stores */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all">
          <div className="flex items-center gap-1.5 text-emerald-600 text-xs font-semibold uppercase tracking-wider">
            <CheckCircle className="w-4 h-4" />
            <span>Active</span>
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-1">{summary.activeStores}</p>
        </div>

        {/* Master Catalog SKUs */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all">
          <div className="flex items-center gap-1.5 text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <Package className="w-4 h-4 text-[#0F2747]" />
            <span>Catalog SKUs</span>
          </div>
          <p className="text-2xl font-black text-[#0F2747] mt-1">{summary.masterSkus}</p>
        </div>

        {/* Total Orders */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all">
          <div className="flex items-center gap-1.5 text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <ShoppingBag className="w-4 h-4 text-blue-600" />
            <span>Orders</span>
          </div>
          <p className="text-2xl font-black text-[#0F2747] mt-1">{summary.totalOrders}</p>
        </div>

        {/* Shoppers */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all">
          <div className="flex items-center gap-1.5 text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <Users className="w-4 h-4 text-purple-600" />
            <span>Shoppers</span>
          </div>
          <p className="text-2xl font-black text-[#0F2747] mt-1">{summary.uniqueShoppers}</p>
        </div>

        {/* GMV Volume */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all">
          <div className="flex items-center gap-1.5 text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <TrendingUp className="w-4 h-4 text-[#0B8E3B]" />
            <span>GMV Volume</span>
          </div>
          <p className="text-2xl font-black text-[#0F2747] mt-1">
            £{Number(summary.totalGmv || 0).toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
}
