"use client";

import React, { useState, useEffect } from "react";
import { getCheckoutStatus } from "@/app/checkout/actions";
import {
  MapPin,
  Phone,
  Clock,
  CheckCircle2,
  PackageCheck,
  AlertCircle,
  Radio,
  Sparkles,
} from "lucide-react";

export interface OrderItem {
  id: string;
  product_name: string;
  product_brand?: string | null;
  pack_size: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface StoreOrder {
  id: string;
  status: "pending" | "accepted" | "ready" | "completed" | "rejected";
  subtotal: number;
  rejection_reason?: string | null;
  stores?: {
    id: string;
    name: string;
    address_line1: string;
    city: string;
    postcode: string;
    phone?: string;
  } | null;
  order_items?: OrderItem[];
}

interface LiveOrderTrackerProps {
  checkoutId: string;
  pickupTime: string;
  initialStoreOrders: StoreOrder[];
}

export function LiveOrderTracker({
  checkoutId,
  pickupTime,
  initialStoreOrders,
}: LiveOrderTrackerProps) {
  const [storeOrders, setStoreOrders] = useState<StoreOrder[]>(initialStoreOrders);
  const [readyAlertStore, setReadyAlertStore] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<string>("Just now");

  useEffect(() => {
    if (!checkoutId) return;

    const interval = setInterval(async () => {
      try {
        const res = await getCheckoutStatus(checkoutId);
        if (res.success && res.storeOrders && res.storeOrders.length > 0) {
          setStoreOrders((prevOrders) => {
            // Check if any order newly flipped to "ready"
            res.storeOrders.forEach((newOrder: any) => {
              const prev = prevOrders.find((p) => p.id === newOrder.id);
              if (prev && prev.status !== "ready" && newOrder.status === "ready") {
                const storeName = newOrder.stores?.name || "A store";
                setReadyAlertStore(storeName);
              }
            });
            return res.storeOrders as StoreOrder[];
          });
          setLastChecked("Just now");
        }
      } catch (err) {
        console.warn("Live status poll error:", err);
      }
    }, 6000); // Poll every 6 seconds

    return () => clearInterval(interval);
  }, [checkoutId]);

  return (
    <div className="space-y-3">
      {/* Real-time Ready Alert Banner */}
      {readyAlertStore && (
        <div className="p-3.5 rounded-2xl bg-emerald-600 text-white shadow-lg flex items-center justify-between gap-3 animate-in slide-in-from-top duration-300">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-4 h-4 text-white animate-spin" />
            </div>
            <div>
              <p className="text-xs font-bold leading-tight">
                Bag Packed & Ready for Pickup!
              </p>
              <p className="text-[11px] text-emerald-100">
                <strong>{readyAlertStore}</strong> has prepared your items at the counter.
              </p>
            </div>
          </div>
          <button
            onClick={() => setReadyAlertStore(null)}
            className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-[11px] font-bold cursor-pointer"
          >
            Got it
          </button>
        </div>
      )}

      {/* Header with Live Radar Pulse */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Your Collection Stops ({storeOrders.length})
          </h2>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/60">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0B8E3B] animate-pulse" />
            Live Sync
          </span>
        </div>
        <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          Pickup: {pickupTime}
        </span>
      </div>

      {/* Store Cards */}
      <div className="space-y-3">
        {storeOrders.map((so, idx) => {
          const store = so.stores;
          const items = so.order_items || [];

          const statusBadge =
            so.status === "ready"
              ? {
                  bg: "bg-emerald-100 text-emerald-900 border-emerald-300 font-black",
                  label: "Ready for Pickup",
                  icon: CheckCircle2,
                }
              : so.status === "accepted"
              ? {
                  bg: "bg-amber-50 text-amber-800 border-amber-200/80 font-bold",
                  label: "Packing Order",
                  icon: PackageCheck,
                }
              : so.status === "completed"
              ? {
                  bg: "bg-slate-100 text-slate-700 border-slate-200 font-bold",
                  label: "Collected",
                  icon: CheckCircle2,
                }
              : so.status === "rejected"
              ? {
                  bg: "bg-rose-50 text-rose-800 border-rose-200 font-bold",
                  label: "Out of Stock",
                  icon: AlertCircle,
                }
              : {
                  bg: "bg-blue-50 text-blue-800 border-blue-200/80 font-bold",
                  label: "Sent to Store",
                  icon: Clock,
                };

          const BadgeIcon = statusBadge.icon;

          return (
            <div
              key={so.id}
              className={`bg-white rounded-2xl border p-4 shadow-2xs space-y-3 transition-all ${
                so.status === "ready"
                  ? "border-emerald-400 ring-2 ring-emerald-400/20 shadow-xs"
                  : "border-slate-200/90"
              }`}
            >
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#0F2747] text-white flex items-center justify-center font-black text-xs flex-shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0F2747] leading-tight">
                      {store?.name || "Local Store"}
                    </h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 font-medium">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {store?.address_line1}, {store?.postcode}
                    </p>
                    {store?.phone && (
                      <a
                        href={`tel:${store.phone}`}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B8E3B] hover:underline mt-1"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Call {store.phone}</span>
                      </a>
                    )}
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider border transition-all ${statusBadge.bg}`}
                >
                  <BadgeIcon className="w-3 h-3" />
                  <span>{statusBadge.label}</span>
                </span>
              </div>

              {/* Items from this store */}
              <div className="space-y-1.5 pl-3 border-l-2 border-emerald-100 text-xs">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between text-slate-700 text-xs py-0.5"
                  >
                    <span className="font-medium text-slate-800">
                      {item.quantity}x {item.product_name} ({item.pack_size})
                    </span>
                    <span className="font-bold text-[#0F2747]">
                      £{Number(item.line_total).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Store Subtotal to pay */}
              <div className="border-t border-slate-100 pt-2.5 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">Pay at this shop counter:</span>
                <span className="font-black text-sm text-[#0F2747]">
                  £{Number(so.subtotal).toFixed(2)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
