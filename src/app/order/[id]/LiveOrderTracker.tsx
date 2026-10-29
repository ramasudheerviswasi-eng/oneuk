"use client";

import React, { useState, useEffect } from "react";
import { getCheckoutStatus, cancelCustomerCheckoutAction } from "@/app/checkout/actions";
import {
  MapPin,
  Phone,
  Clock,
  CheckCircle2,
  PackageCheck,
  AlertCircle,
  Truck,
  Sparkles,
  XCircle,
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
  status: "pending" | "accepted" | "ready" | "out_for_delivery" | "completed" | "rejected";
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
  orderType?: "pickup" | "delivery";
  deliveryAddress?: string;
  deliveryFee?: number;
  initialStoreOrders: StoreOrder[];
}

export function LiveOrderTracker({
  checkoutId,
  pickupTime,
  orderType = "pickup",
  deliveryAddress,
  deliveryFee = 0,
  initialStoreOrders,
}: LiveOrderTrackerProps) {
  const [storeOrders, setStoreOrders] = useState<StoreOrder[]>(initialStoreOrders);
  const [readyAlert, setReadyAlert] = useState<string | null>(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const isDelivery = orderType === "delivery";

  const handleCancelOrder = async () => {
    if (
      !window.confirm(
        "Are you sure you want to cancel your order? This will cancel items across all shops."
      )
    ) {
      return;
    }

    setCancelLoading(true);
    setCancelError(null);
    try {
      const res = await cancelCustomerCheckoutAction(checkoutId);
      if (res.success) {
        setStoreOrders((prev) =>
          prev.map((so) => ({
            ...so,
            status: "rejected" as const,
            rejection_reason: "Cancelled by customer",
          }))
        );
      } else {
        setCancelError(res.message || "Failed to cancel order.");
      }
    } catch (err: any) {
      setCancelError(err?.message || "Failed to cancel order.");
    } finally {
      setCancelLoading(false);
    }
  };

  const isCancellable =
    storeOrders.length > 0 &&
    storeOrders.every((so) => so.status === "pending" || so.status === "accepted");
  const allRejected =
    storeOrders.length > 0 && storeOrders.every((so) => so.status === "rejected");

  useEffect(() => {
    if (!checkoutId) return;

    const interval = setInterval(async () => {
      try {
        const res = await getCheckoutStatus(checkoutId);
        if (res.success && res.storeOrders && res.storeOrders.length > 0) {
          setStoreOrders((prevOrders) => {
            // Check for status flips to "ready" or "out_for_delivery"
            res.storeOrders.forEach((newOrder: any) => {
              const prev = prevOrders.find((p) => p.id === newOrder.id);
              if (prev && prev.status !== newOrder.status) {
                if (newOrder.status === "out_for_delivery") {
                  setReadyAlert("🚚 Driver is on the way with your order! Arriving shortly.");
                } else if (newOrder.status === "ready" && !isDelivery) {
                  const storeName = newOrder.stores?.name || "A store";
                  setReadyAlert(`🛍️ ${storeName} has packed your bag and it's ready at the counter!`);
                }
              }
            });
            return res.storeOrders as StoreOrder[];
          });
        }
      } catch (err) {
        console.warn("Live status poll error:", err);
      }
    }, 6000); // Poll every 6 seconds

    return () => clearInterval(interval);
  }, [checkoutId, isDelivery]);

  const anyOutForDelivery = storeOrders.some((so) => so.status === "out_for_delivery");
  const allCompleted = storeOrders.length > 0 && storeOrders.every((so) => so.status === "completed");

  return (
    <div className="space-y-3">
      {/* Real-time Alert Banner */}
      {readyAlert && (
        <div className="p-3.5 rounded-2xl bg-emerald-600 text-white shadow-lg flex items-center justify-between gap-3 animate-in slide-in-from-top duration-300">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-4 h-4 text-white animate-spin" />
            </div>
            <div>
              <p className="text-xs font-bold leading-tight">Live Status Update</p>
              <p className="text-[11px] text-emerald-100">{readyAlert}</p>
            </div>
          </div>
          <button
            onClick={() => setReadyAlert(null)}
            className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-[11px] font-bold cursor-pointer"
          >
            Got it
          </button>
        </div>
      )}

      {/* Driver On The Way Hero Banner */}
      {anyOutForDelivery && (
        <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200/80 flex items-center gap-3 shadow-2xs animate-pulse">
          <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center flex-shrink-0">
            <Truck className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <h3 className="text-xs font-bold text-purple-950">
              Driver is on the way!
            </h3>
            <p className="text-[11px] text-purple-800 font-medium">
              Your courier is en route to <strong>{deliveryAddress || "your address"}</strong>. Please have your contactless card or phone ready.
            </p>
          </div>
        </div>
      )}

      {/* Completed Banner */}
      {allCompleted && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center gap-3 shadow-2xs">
          <div className="w-8 h-8 rounded-xl bg-[#0B8E3B] text-white flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <h3 className="text-xs font-bold text-emerald-950">
              {isDelivery ? "Order delivered & paid" : "Order collected & paid"}
            </h3>
            <p className="text-[11px] text-emerald-800 font-medium">
              Thank you for shopping local with OneUK!
            </p>
          </div>
        </div>
      )}

      {/* Cancelled Banner */}
      {allRejected && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-center gap-3 shadow-2xs">
          <div className="w-8 h-8 rounded-xl bg-rose-600 text-white flex items-center justify-center flex-shrink-0">
            <XCircle className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <h3 className="text-xs font-bold text-rose-950">
              Order cancelled
            </h3>
            <p className="text-[11px] text-rose-800 font-medium">
              {storeOrders[0]?.rejection_reason || "This order was cancelled and will not be prepared or delivered."}
            </p>
          </div>
        </div>
      )}

      {/* Header with Live Sync Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 px-1">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-bold text-slate-700">
            {isDelivery ? `Stores fulfilling delivery (${storeOrders.length})` : `Collection stops (${storeOrders.length})`}
          </h2>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/60">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0B8E3B] animate-pulse" />
            Live Sync
          </span>
        </div>
        <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span>{isDelivery ? `Window: ${pickupTime}` : `Pickup: ${pickupTime}`}</span>
        </span>
      </div>

      {/* Store Cards */}
      <div className="space-y-3">
        {storeOrders.map((so, idx) => {
          const store = so.stores;
          const items = so.order_items || [];

          const statusBadge =
            so.status === "out_for_delivery"
              ? {
                  bg: "bg-purple-50 text-purple-800 border-purple-200 font-semibold animate-pulse",
                  label: "Driver on way",
                  icon: Truck,
                }
              : so.status === "ready"
              ? {
                  bg: "bg-emerald-50 text-emerald-800 border-emerald-200 font-semibold",
                  label: isDelivery ? "Packed for courier" : "Ready for pickup",
                  icon: CheckCircle2,
                }
              : so.status === "accepted"
              ? {
                  bg: "bg-amber-50 text-amber-800 border-amber-200/80 font-semibold",
                  label: "Preparing order",
                  icon: PackageCheck,
                }
              : so.status === "completed"
              ? {
                  bg: "bg-slate-100 text-slate-700 border-slate-200 font-semibold",
                  label: isDelivery ? "Delivered" : "Collected",
                  icon: CheckCircle2,
                }
              : so.status === "rejected"
              ? {
                  bg: "bg-rose-50 text-rose-800 border-rose-200 font-semibold",
                  label: "Out of stock",
                  icon: AlertCircle,
                }
              : {
                  bg: "bg-blue-50 text-blue-800 border-blue-200/80 font-semibold",
                  label: "Sent to store",
                  icon: Clock,
                };

          const BadgeIcon = statusBadge.icon;

          return (
            <div
              key={so.id}
              className={`bg-white rounded-2xl border p-4 shadow-2xs space-y-3 transition-all ${
                so.status === "out_for_delivery"
                  ? "border-purple-400 ring-2 ring-purple-400/20 shadow-xs"
                  : so.status === "ready"
                  ? "border-emerald-400 ring-2 ring-emerald-400/20 shadow-xs"
                  : "border-slate-200/90"
              }`}
            >
              <div className="border-b border-slate-100 pb-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-emerald-50 text-[#0B8E3B] border border-emerald-200/80 font-bold text-xs flex items-center justify-center flex-shrink-0">
                      {idx + 1}
                    </span>
                    <h3 className="text-sm font-bold text-slate-800 truncate">
                      {store?.name || "Local Store"}
                    </h3>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold border flex-shrink-0 transition-all ${statusBadge.bg}`}
                  >
                    <BadgeIcon className="w-3 h-3" />
                    <span>{statusBadge.label}</span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 pl-8">
                  <span className="flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span>{store?.address_line1}, {store?.postcode}</span>
                  </span>
                  {store?.phone && (
                    <a
                      href={`tel:${store.phone}`}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B8E3B] hover:text-[#087531]"
                    >
                      <Phone className="w-3 h-3" />
                      <span>{store.phone}</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Items from this store */}
              <div className="bg-slate-50/70 rounded-xl p-2.5 divide-y divide-slate-100 space-y-1.5 text-xs">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 pt-1 first:pt-0"
                  >
                    <span className="font-medium text-slate-800">
                      {item.quantity}× {item.product_name} {item.pack_size ? `(${item.pack_size})` : ""}
                    </span>
                    <span className="font-semibold text-slate-800 flex-shrink-0">
                      £{Number(item.line_total).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Subtotal */}
              <div className="pt-1 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">
                  {isDelivery ? "Shop subtotal:" : "Pay at this counter:"}
                </span>
                <span className="font-extrabold text-sm text-slate-800">
                  £{Number(so.subtotal).toFixed(2)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Customer Cancel Action (Time-gated to pending / accepted state) */}
      {isCancellable && (
        <div className="pt-2 text-center space-y-1.5">
          <button
            onClick={handleCancelOrder}
            disabled={cancelLoading}
            className="text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-4 py-2 rounded-xl transition-all cursor-pointer active:scale-95 disabled:opacity-50 border border-rose-200/60 shadow-2xs"
          >
            {cancelLoading ? "Cancelling order..." : "Cancel this order"}
          </button>
          {cancelError && (
            <p className="text-[11px] text-rose-500 font-medium">{cancelError}</p>
          )}
        </div>
      )}
    </div>
  );
}
