"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  ShoppingBag,
  Clock,
  Phone,
  Loader2,
  CheckCircle2,
  Send,
  Truck,
  MapPin,
  ExternalLink,
  XCircle,
  Info,
} from "lucide-react";
import { OrderStatusInfoModal } from "@/components/common/OrderStatusInfoModal";
import { dispatchStoreOrder, completeStoreOrder, cancelStoreOrderByAdmin } from "../actions";

interface StoreOrder {
  id: string;
  store_id: string;
  subtotal: number;
  status: string;
  stores?: {
    name?: string;
  };
}

interface CheckoutOrder {
  id: string;
  pickup_code: string;
  customer_name: string;
  customer_phone: string;
  pickup_time?: string;
  grand_total: number;
  order_type?: "pickup" | "delivery";
  delivery_address?: string | null;
  delivery_postcode?: string | null;
  delivery_fee?: number;
  created_at?: string;
  store_orders?: StoreOrder[];
}

interface OrdersTabProps {
  orders: CheckoutOrder[];
  loading: boolean;
  onRefreshOrders?: () => void;
}

export function OrdersTab({
  orders,
  loading,
  onRefreshOrders,
}: OrdersTabProps) {
  const [search, setSearch] = useState("");
  const [actionPendingId, setActionPendingId] = useState<string | null>(null);
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  const filteredOrders = useMemo(() => {
    const term = search.toLowerCase().trim();
    return orders.filter((o) => {
      if (!term) return true;
      return (
        (o.pickup_code && o.pickup_code.toLowerCase().includes(term)) ||
        (o.customer_name && o.customer_name.toLowerCase().includes(term)) ||
        (o.customer_phone && o.customer_phone.toLowerCase().includes(term)) ||
        (o.delivery_postcode && o.delivery_postcode.toLowerCase().includes(term))
      );
    });
  }, [orders, search]);

  const handleDispatchWhatsApp = async (chk: CheckoutOrder, so: StoreOrder) => {
    // 1. Format Driver Dispatch Message
    const msg = `*OneUK Home Delivery* 🚚
*Order:* #${chk.pickup_code}
*Customer:* ${chk.customer_name} (${chk.customer_phone})
*Drop Address:* ${chk.delivery_address || "Address on file"}, ${chk.delivery_postcode || ""}
*Pickup Shop:* ${so.stores?.name || "Local Shop"}
*Amount to Collect on Card Reader:* £${Number(chk.grand_total).toFixed(2)}
*Delivery Window:* ${chk.pickup_time || "Today"}

Please bring pocket card reader (SumUp/Zettle). Tap Apple Pay/card at doorstep.`;

    const waUrl = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, "_blank");

    // 2. Transition status to out_for_delivery
    setActionPendingId(so.id);
    try {
      const res = await dispatchStoreOrder(so.id);
      if (res.success && onRefreshOrders) {
        onRefreshOrders();
      } else if (!res.success) {
        alert(res.message || "Failed to dispatch order.");
      }
    } finally {
      setActionPendingId(null);
    }
  };

  const handleComplete = async (storeOrderId: string) => {
    setActionPendingId(storeOrderId);
    try {
      const res = await completeStoreOrder(storeOrderId);
      if (res.success && onRefreshOrders) {
        onRefreshOrders();
      } else if (!res.success) {
        alert(res.message || "Failed to complete order.");
      }
    } finally {
      setActionPendingId(null);
    }
  };

  const handleCancelOrder = async (storeOrderId: string) => {
    const reason = prompt(
      "Enter reason for cancelling this order (e.g. Courier unavailable / Customer requested):",
      "Cancelled by platform administrator"
    );
    if (reason === null) return;

    setActionPendingId(storeOrderId);
    try {
      const res = await cancelStoreOrderByAdmin(storeOrderId, reason.trim() || "Cancelled by admin");
      if (res.success && onRefreshOrders) {
        onRefreshOrders();
      } else if (!res.success) {
        alert(res.message || "Failed to cancel order.");
      }
    } finally {
      setActionPendingId(null);
    }
  };

  if (loading && orders.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
        <Loader2 className="w-6 h-6 animate-spin text-[#073B2E] mx-auto" />
        <p className="text-xs font-semibold text-slate-500">Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Header: Title, Light Transparent (i) Trigger & Order Count */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <h2 className="text-sm font-bold text-[#0F2747]">Customer Orders</h2>
          <button
            type="button"
            onClick={() => setIsInfoOpen(true)}
            className="w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:text-[#0F2747] hover:bg-slate-100 transition-all active:scale-90 cursor-pointer"
            aria-label="Order status guide"
            title="What do these order statuses mean?"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
        </div>
        <span className="text-[11px] font-semibold text-slate-400">
          {orders.length} {orders.length === 1 ? "order" : "orders"}
        </span>
      </div>

      {/* Order Status Legend Modal */}
      <OrderStatusInfoModal
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
        role="admin"
      />

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by pickup code (#1234), customer name, postcode, or phone..."
          className="w-full bg-white rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#073B2E] shadow-2xs"
        />
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500">
          {search ? "No orders found matching search criteria." : "No orders placed yet."}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((chk) => {
            const isDelivery = chk.order_type === "delivery";

            return (
              <div
                key={chk.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-3 hover:border-slate-300 transition-all"
              >
                {/* Order Header */}
                <div className="flex items-start justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-mono text-base font-black text-[#073B2E] bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-200/80 shadow-2xs">
                      #{chk.pickup_code}
                    </span>

                    {isDelivery ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-blue-50 text-blue-800 border border-blue-200/60">
                        <Truck className="w-3 h-3 text-blue-700" />
                        <span>Delivery</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
                        <span>Pickup</span>
                      </span>
                    )}

                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{chk.customer_name}</h4>
                      <p className="text-xs text-slate-500 font-mono flex items-center gap-2 mt-0.5">
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" />
                          {chk.customer_phone}
                        </span>
                        {chk.pickup_time && (
                          <span className="flex items-center gap-1 text-slate-400">
                            • <Clock className="w-3 h-3 text-slate-400" />
                            {chk.pickup_time}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] font-medium text-slate-400 block">
                      Total
                    </span>
                    <span className="text-base font-black text-slate-900">
                      £{Number(chk.grand_total || 0).toFixed(2)}
                    </span>
                    {isDelivery && Number(chk.delivery_fee) > 0 && (
                      <span className="text-[10px] text-slate-400 block font-medium">
                        (inc. £{Number(chk.delivery_fee).toFixed(2)} delivery)
                      </span>
                    )}
                  </div>
                </div>

                {/* Delivery Drop Address (If Delivery Order) */}
                {isDelivery && chk.delivery_address && (
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs text-slate-800 flex-wrap gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                      <span className="break-words">
                        <strong>Drop:</strong> {chk.delivery_address},{" "}
                        <span className="font-mono uppercase font-bold">{chk.delivery_postcode}</span>
                      </span>
                    </div>
                    <span className="text-[10px] font-medium text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200 flex-shrink-0">
                      Card reader at doorstep
                    </span>
                  </div>
                )}

                {/* Split Store Orders Breakdown */}
                <div className="space-y-2 pl-3 border-l-2 border-slate-200 text-xs">
                  {(chk.store_orders || []).map((so) => (
                    <div
                      key={so.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-slate-700 bg-slate-50/70 p-2.5 rounded-xl border border-slate-100"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900">
                          {so.stores?.name || "Store"}
                        </span>
                        <span
                          className={`text-[11px] font-semibold capitalize px-2 py-0.5 rounded-full ${
                            so.status === "completed"
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200/60"
                              : so.status === "out_for_delivery"
                              ? "bg-purple-50 text-purple-900 border border-purple-200/60"
                              : so.status === "ready"
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200/60"
                              : "bg-amber-50 text-amber-800 border border-amber-200/60"
                          }`}
                        >
                          {so.status === "out_for_delivery" ? "With driver" : so.status}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-black text-slate-900">
                          £{Number(so.subtotal || 0).toFixed(2)}
                        </span>

                        {/* Quick Status Transitions & WhatsApp Dispatch */}
                        {isDelivery && (so.status === "ready" || so.status === "pending" || so.status === "accepted") ? (
                          <button
                            onClick={() => handleDispatchWhatsApp(chk, so)}
                            disabled={actionPendingId === so.id}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95 disabled:opacity-50"
                            title="Open WhatsApp with driver dispatch details & mark out for delivery"
                          >
                            {actionPendingId === so.id ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <Send className="w-3 h-3" />
                            )}
                            <span>Dispatch via WhatsApp</span>
                          </button>
                        ) : so.status === "out_for_delivery" ? (
                          <button
                            onClick={() => handleComplete(so.id)}
                            disabled={actionPendingId === so.id}
                            className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95 disabled:opacity-50"
                            title="Confirm delivery complete & payment collected at door"
                          >
                            {actionPendingId === so.id ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-3 h-3" />
                            )}
                            <span>Mark Delivered & Paid</span>
                          </button>
                        ) : null}

                        {/* Admin Emergency Cancel Button */}
                        {so.status !== "completed" && so.status !== "rejected" && (
                          <button
                            onClick={() => handleCancelOrder(so.id)}
                            disabled={actionPendingId === so.id}
                            className="px-2.5 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-[11px] font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer active:scale-95 disabled:opacity-50"
                            title="Cancel this order"
                          >
                            <XCircle className="w-3 h-3" />
                            <span>Cancel</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
