"use client";

import React, { useState, useMemo } from "react";
import { Search, MapPin, Phone, CheckCircle, XCircle, Loader2, Info, Store } from "lucide-react";
import { ContextualInfoSheet } from "@/components/common/ContextualInfoSheet";

interface StoreRecord {
  id: string;
  name: string;
  address_line1?: string;
  city?: string;
  postcode?: string;
  lat?: number;
  lng?: number;
  phone?: string;
  status: "approved" | "pending" | "suspended" | string;
  created_at?: string;
}

interface StoresTabProps {
  stores: StoreRecord[];
  loading: boolean;
  onToggleStatus: (storeId: string, newStatus: "approved" | "pending" | "suspended") => void;
  isPending: boolean;
}

export function StoresTab({
  stores,
  loading,
  onToggleStatus,
  isPending,
}: StoresTabProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "suspended">("all");
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  const counts = useMemo(() => {
    return {
      all: stores.length,
      pending: stores.filter((s) => s.status === "pending").length,
      approved: stores.filter((s) => s.status === "approved").length,
      suspended: stores.filter((s) => s.status === "suspended").length,
    };
  }, [stores]);

  const filteredStores = useMemo(() => {
    const term = search.toLowerCase().trim();
    return stores.filter((s) => {
      const matchesStatus = statusFilter === "all" || s.status === statusFilter;
      const matchesSearch =
        !term ||
        (s.name && s.name.toLowerCase().includes(term)) ||
        (s.city && s.city.toLowerCase().includes(term)) ||
        (s.postcode && s.postcode.toLowerCase().includes(term));
      return matchesStatus && matchesSearch;
    });
  }, [stores, search, statusFilter]);

  if (loading && stores.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
        <Loader2 className="w-6 h-6 animate-spin text-[#073B2E] mx-auto" />
        <p className="text-xs font-semibold text-slate-500">Loading verified stores...</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Search and Filter Row */}
      <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search stores by name, city, or postcode..."
            className="w-full bg-white rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#073B2E] shadow-2xs"
          />
        </div>

        {/* Status Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(["all", "pending", "approved", "suspended"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                statusFilter === status
                  ? "bg-[#073B2E] text-white shadow-2xs"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span className="capitalize">{status}</span>
              <span className="ml-1.5 opacity-75 text-[11px]">({counts[status]})</span>
            </button>
          ))}

          {/* Info Guide Trigger */}
          <button
            type="button"
            onClick={() => setIsInfoOpen(true)}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-800 hover:bg-slate-100 border border-transparent hover:border-slate-200 transition-all active:scale-90 cursor-pointer flex-shrink-0"
            aria-label="Store status guide"
            title="What do these store statuses mean?"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Stores List */}
      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-2xs">
        {filteredStores.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            {search || statusFilter !== "all"
              ? "No stores matching current filter criteria."
              : "No stores registered on the platform yet."}
          </div>
        ) : (
          filteredStores.map((store) => (
            <div
              key={store.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
            >
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-bold text-slate-900">{store.name}</h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                      store.status === "approved"
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200/60"
                        : store.status === "suspended"
                        ? "bg-rose-50 text-rose-800 border border-rose-200/60"
                        : "bg-amber-50 text-amber-800 border border-amber-200/60"
                    }`}
                  >
                    {store.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1 flex-wrap">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>
                    {store.address_line1 || "No address"}, {store.city || ""} ({store.postcode || ""})
                  </span>
                  {store.lat !== undefined && store.lng !== undefined && (
                    <span className="text-slate-400 font-mono text-[11px]">
                      • GPS: {Number(store.lat).toFixed(4)}, {Number(store.lng).toFixed(4)}
                    </span>
                  )}
                </p>
                {store.phone && (
                  <p className="text-xs text-slate-400 font-mono mt-0.5 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>{store.phone}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                {store.status !== "approved" ? (
                  <button
                    onClick={() => onToggleStatus(store.id, "approved")}
                    disabled={isPending}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-2xs transition-all active:scale-95 disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>
                ) : (
                  <button
                    onClick={() => onToggleStatus(store.id, "suspended")}
                    disabled={isPending}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-300 text-slate-700 hover:text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors active:scale-95 disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Suspend</span>
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Store Lifecycle Status Guide (Instagram Geometry) */}
      <ContextualInfoSheet
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
        title="Store Lifecycle Guide"
        subtitle="Operational stages for verified shops on OneUK"
        items={[
          {
            title: "Pending",
            badge: "Awaiting Verification",
            badgeColor: "bg-amber-100 text-amber-800",
            icon: Store,
            desc: "Newly registered shop awaiting admin identity, address, and trading verification before going live.",
          },
          {
            title: "Approved",
            badge: "Live on Storefront",
            badgeColor: "bg-emerald-100 text-emerald-800",
            icon: CheckCircle,
            desc: "Active verified store; appears in customer radius search, publishes stock, and accepts pickup/delivery orders.",
          },
          {
            title: "Suspended",
            badge: "Deactivated",
            badgeColor: "bg-rose-100 text-rose-800",
            icon: XCircle,
            desc: "Temporarily deactivated shop; all inventory is hidden from customer feeds in 0ms and order acceptance is blocked.",
          },
        ]}
        footnote="- approving or suspending a store updates live customer radius feeds instantly across the platform."
      />
    </div>
  );
}
