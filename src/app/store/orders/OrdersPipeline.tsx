"use client";

import React, { useState, useEffect, useTransition } from "react";
import { updateStoreOrderStatus, fetchLatestStoreOrders } from "../actions";
import {
  ShoppingBag,
  Search,
  Clock,
  Phone,
  User,
  CheckCircle,
  AlertCircle,
  XCircle,
  PackageCheck,
  Check,
  X,
  Loader2,
  DollarSign,
  Volume2,
  VolumeX,
  Bell,
  Radio,
} from "lucide-react";

export interface StoreOrderItem {
  id: string;
  product_name: string;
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
  created_at: string;
  checkout: {
    pickup_code: string;
    customer_name: string;
    customer_phone: string;
    pickup_time: string;
  };
  order_items: StoreOrderItem[];
}

function playNewOrderChime() {
  try {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    if (ctx.state === "suspended") {
      ctx.resume();
    }
    const now = ctx.currentTime;

    // First note (587.33 Hz - D5)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(587.33, now);
    gain1.gain.setValueAtTime(0.2, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.3);

    // Second note (880 Hz - A5, bright pleasant chime)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(880, now + 0.15);
    gain2.gain.setValueAtTime(0.3, now + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.15);
    osc2.stop(now + 0.55);
  } catch (err) {
    console.warn("Audio context chime unavailable:", err);
  }
}

export function OrdersPipeline({
  initialOrders,
  storeId,
}: {
  initialOrders: StoreOrder[];
  storeId?: string;
}) {
  const [orders, setOrders] = useState<StoreOrder[]>(initialOrders);
  const [searchCode, setSearchCode] = useState("");
  const [activeTab, setActiveTab] = useState<string>("active");
  const [isPending, startTransition] = useTransition();
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [newOrderAlert, setNewOrderAlert] = useState<string | null>(null);

  // Restore sound preference from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("oneuk_store_sound");
    if (saved !== null) {
      setSoundEnabled(saved === "true");
    }
  }, []);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    localStorage.setItem("oneuk_store_sound", String(next));
    if (next) {
      playNewOrderChime();
    }
  };

  // Live Auto-Refresh every 8 seconds
  useEffect(() => {
    if (!storeId) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetchLatestStoreOrders(storeId);
        if (res.success && res.orders) {
          setOrders((prevOrders) => {
            const prevIds = new Set(prevOrders.map((o) => o.id));
            const newPending = res.orders.filter(
              (o: StoreOrder) => !prevIds.has(o.id) && o.status === "pending"
            );

            if (newPending.length > 0) {
              if (soundEnabled) {
                playNewOrderChime();
              }
              setNewOrderAlert(newPending[0].checkout.pickup_code);
            }
            return res.orders;
          });
        }
      } catch (err) {
        console.warn("Periodic order sync error:", err);
      }
    }, 8000);

    return () => clearInterval(interval);
  }, [storeId, soundEnabled]);

  // Optimistic status update
  const handleStatusChange = async (
    orderId: string,
    newStatus: "pending" | "accepted" | "ready" | "completed" | "rejected",
    reason?: string
  ) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );

    startTransition(async () => {
      await updateStoreOrderStatus(orderId, newStatus, reason);
    });
  };

  const handleReject = async (orderId: string) => {
    const reason = prompt("Enter reason for rejecting this order (e.g. out of stock):");
    if (reason === null) return;
    await handleStatusChange(orderId, "rejected", reason || "Items out of stock");
  };

  // Filter orders by tab and search
  const filteredOrders = orders.filter((order) => {
    // Search by code, customer name, or phone
    const term = searchCode.toLowerCase().replace("#", "").trim();
    if (term) {
      const matchCode = order.checkout.pickup_code.toLowerCase().includes(term);
      const matchName = order.checkout.customer_name.toLowerCase().includes(term);
      const matchPhone = order.checkout.customer_phone.includes(term);
      if (!matchCode && !matchName && !matchPhone) return false;
    }

    // Tab filter
    if (activeTab === "active") {
      return order.status === "pending" || order.status === "accepted" || order.status === "ready";
    }
    if (activeTab === "pending") return order.status === "pending";
    if (activeTab === "ready") return order.status === "ready";
    if (activeTab === "completed") return order.status === "completed";
    return true; // "all"
  });

  const pendingCount = orders.filter((o) => o.status === "pending").length;
  const readyCount = orders.filter((o) => o.status === "ready").length;

  return (
    <div className="space-y-4">
      {/* Real-time Order Alert Toast Banner */}
      {newOrderAlert && (
        <div className="p-3.5 rounded-2xl bg-emerald-600 text-white shadow-lg flex items-center justify-between gap-3 animate-in slide-in-from-top duration-250">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <Bell className="w-4 h-4 text-white animate-bounce" />
            </div>
            <div>
              <p className="text-xs font-bold leading-tight">
                New Order Received! Code: #{newOrderAlert}
              </p>
              <p className="text-[11px] text-emerald-100">
                Added to your pipeline in real-time. Prepare items for collection.
              </p>
            </div>
          </div>
          <button
            onClick={() => setNewOrderAlert(null)}
            className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-bold cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Controls Bar: Search & Status Indicators */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchCode}
            onChange={(e) => setSearchCode(e.target.value)}
            placeholder="Search code or customer..."
            className="w-full bg-white rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B8E3B] focus:ring-2 focus:ring-[#0B8E3B]/10 shadow-2xs transition-all"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0 justify-end">
          {/* Live Sync Radar Pill */}
          <div className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200/60 text-emerald-800 text-[10px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0B8E3B] animate-pulse" />
            <span>Live Sync</span>
          </div>

          {/* Sound Alert Toggle */}
          <button
            type="button"
            onClick={toggleSound}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
              soundEnabled
                ? "bg-[#0B8E3B]/10 border-[#0B8E3B]/30 text-[#0B8E3B] hover:bg-[#0B8E3B]/20"
                : "bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200"
            }`}
            title={soundEnabled ? "Mute alert chime" : "Enable alert chime"}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#0B8E3B]" />
                <span>Chime ON</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                <span>Muted</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Status Filter Tabs (Single-Word Concise Labels to Eliminate Clipping) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setActiveTab("active")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 active:scale-95 cursor-pointer ${
            activeTab === "active"
              ? "bg-[#0F2747] text-white shadow-2xs"
              : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
          }`}
        >
          <span>Active</span>
          {pendingCount + readyCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-[#0B8E3B] text-white text-[10px] flex items-center justify-center font-bold">
              {pendingCount + readyCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("pending")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 active:scale-95 cursor-pointer ${
            activeTab === "pending"
              ? "bg-amber-600 text-white shadow-2xs"
              : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
          }`}
        >
          <span>Pending</span>
          {pendingCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-amber-500 text-white text-[10px] flex items-center justify-center font-bold">
              {pendingCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("ready")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 active:scale-95 cursor-pointer ${
            activeTab === "ready"
              ? "bg-emerald-600 text-white shadow-2xs"
              : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
          }`}
        >
          <span>Ready</span>
          {readyCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-emerald-500 text-white text-[10px] flex items-center justify-center font-bold">
              {readyCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("completed")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors active:scale-95 cursor-pointer ${
            activeTab === "completed"
              ? "bg-slate-700 text-white shadow-2xs"
              : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
          }`}
        >
          <span>History</span>
        </button>

        <button
          onClick={() => setActiveTab("all")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors active:scale-95 cursor-pointer ${
            activeTab === "all"
              ? "bg-slate-700 text-white shadow-2xs"
              : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
          }`}
        >
          <span>All</span>
        </button>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-2">
          <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-700">No orders found</h3>
          <p className="text-xs text-slate-400">
            {searchCode ? `No orders match code "${searchCode}"` : "No orders in this tab."}
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredOrders.map((order) => {
            const chk = order.checkout;
            const items = order.order_items || [];

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-3"
              >
                {/* Header Row: Pickup Code & Customer */}
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xl font-black text-[#0B8E3B] bg-emerald-50 px-2.5 py-0.5 rounded-xl border border-emerald-200/80">
                        #{chk?.pickup_code}
                      </span>
                      <div>
                        <h3 className="text-sm font-extrabold text-[#0F2747] leading-tight">
                          {chk?.customer_name}
                        </h3>
                        <p className="text-xs text-slate-500 font-mono mt-0.5 flex items-center gap-1 font-medium">
                          <Phone className="w-3 h-3 text-slate-400" />
                          {chk?.customer_phone}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block leading-tight">
                      To Collect
                    </span>
                    <span className="text-lg font-black text-[#0F2747] leading-tight">
                      £{Number(order.subtotal).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Pickup Time */}
                <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    Estimated Pickup: <strong className="text-[#0F2747]">{chk?.pickup_time}</strong>
                  </span>
                </div>

                {/* Items to Pack */}
                <div className="border-t border-slate-100 pt-2 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Items to Pack ({items.length}):
                  </span>
                  <div className="space-y-1">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex justify-between items-center text-xs text-slate-800 bg-slate-50/50 p-1.5 rounded-lg border border-slate-100/60"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-md bg-white border border-slate-200 flex items-center justify-center font-bold text-[#0F2747] text-[11px]">
                            {item.quantity}
                          </span>
                          <span className="font-medium text-slate-900">{item.product_name}</span>
                          <span className="text-[11px] text-slate-400">({item.pack_size})</span>
                        </div>
                        <span className="font-bold text-[#0F2747]">
                          £{Number(item.line_total).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Pipeline Buttons */}
                <div className="border-t border-slate-100 pt-3 flex items-center justify-between gap-2 flex-wrap">
                  {/* Status Indicator */}
                  <div>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        order.status === "pending"
                          ? "bg-amber-100 text-amber-800"
                          : order.status === "accepted"
                          ? "bg-blue-100 text-blue-800"
                          : order.status === "ready"
                          ? "bg-emerald-100 text-emerald-800"
                          : order.status === "completed"
                          ? "bg-slate-100 text-slate-700"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      Status: {order.status}
                    </span>
                  </div>

                  {/* Actions by Status */}
                  <div className="flex items-center gap-2">
                    {order.status === "pending" && (
                      <>
                        <button
                          onClick={() => handleReject(order.id)}
                          disabled={isPending}
                          className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => handleStatusChange(order.id, "accepted")}
                          disabled={isPending}
                          className="px-4 py-2 rounded-xl bg-[#0F2747] hover:bg-slate-800 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Accept & Pack
                        </button>
                      </>
                    )}

                    {order.status === "accepted" && (
                      <button
                        onClick={() => handleStatusChange(order.id, "ready")}
                        disabled={isPending}
                        className="px-4 py-2 rounded-xl bg-[#0B8E3B] hover:bg-[#087531] text-white text-xs font-bold shadow-xs flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                      >
                        <PackageCheck className="w-4 h-4" />
                        Mark Ready for Collection
                      </button>
                    )}

                    {order.status === "ready" && (
                      <button
                        onClick={() => {
                          if (
                            confirm(
                              `Confirm collection:\nDid customer pay £${Number(
                                order.subtotal
                              ).toFixed(2)} and receive their items?`
                            )
                          ) {
                            handleStatusChange(order.id, "completed");
                          }
                        }}
                        disabled={isPending}
                        className="px-4 py-2 rounded-xl bg-[#0B8E3B] hover:bg-[#087531] text-white text-xs font-extrabold shadow-sm flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                      >
                        <CheckCircle className="w-4 h-4 text-[#A7D949]" />
                        Collect £{Number(order.subtotal).toFixed(2)} & Hand Over
                      </button>
                    )}

                    {order.status === "completed" && (
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Completed & Paid
                      </span>
                    )}

                    {order.status === "rejected" && (
                      <span className="text-xs text-rose-500 flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5" />
                        Rejected: {order.rejection_reason || "Unavailable"}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
