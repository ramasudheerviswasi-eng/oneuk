"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { lookupCustomerOrder } from "@/app/checkout/actions";
import {
  X,
  ClipboardList,
  Store,
  QrCode,
  Search,
  Loader2,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Truck,
  Info,
  ArrowLeft,
} from "lucide-react";

export interface StoredOrder {
  id: string;
  code: string;
  customerName?: string;
  total: number;
  itemCount: number;
  stores: string[];
  createdAt: string;
  orderType?: "pickup" | "delivery";
}

interface OrdersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function OrdersModal({ isOpen, onClose }: OrdersModalProps) {
  const [recentOrders, setRecentOrders] = useState<StoredOrder[]>([]);
  const [profilePhone, setProfilePhone] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResult, setSearchResult] = useState<any[] | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [showLookupInfo, setShowLookupInfo] = useState(false);

  const mergeAndSaveOrders = (ordersToSave: any[]) => {
    const mapped: StoredOrder[] = ordersToSave.map((ord: any) => ({
      id: ord.id,
      code: ord.pickup_code,
      customerName: ord.customer_name,
      total: Number(ord.grand_total || 0),
      itemCount: ord.store_orders?.length || 1,
      stores: ord.store_orders?.map((so: any) => so.stores?.name).filter(Boolean) || [],
      createdAt: ord.created_at,
      orderType: ord.order_type,
    }));

    setRecentOrders((prev) => {
      const existingIds = new Set(prev.map((o) => o.id));
      const filtered = mapped.filter((o) => !existingIds.has(o.id));
      const updated = [...filtered, ...prev];
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("oneuk_recent_orders", JSON.stringify(updated));
        } catch (e) {
          console.warn("Could not save merged orders:", e);
        }
      }
      return updated;
    });
  };

  const removeRecentOrder = (orderId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setRecentOrders((prev) => {
      const updated = prev.filter((o) => o.id !== orderId);
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("oneuk_recent_orders", JSON.stringify(updated));
        } catch (err) {
          console.warn("Could not remove order from localStorage:", err);
        }
      }
      return updated;
    });
  };

  const clearAllRecentOrders = () => {
    setRecentOrders([]);
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("oneuk_recent_orders");
      } catch (err) {
        console.warn("Could not clear recent orders:", err);
      }
    }
  };

  const syncOrdersForPhone = async (phone: string) => {
    if (!phone || phone.trim().length < 3) return;
    setSearchLoading(true);
    setSearchError(null);
    try {
      const res = await lookupCustomerOrder(phone.trim());
      if (res.success && res.orders && res.orders.length > 0) {
        mergeAndSaveOrders(res.orders);
      }
    } catch (e) {
      console.warn("Auto-sync orders failed:", e);
    } finally {
      setSearchLoading(false);
    }
  };

  // Load orders and auto-sync by saved phone if switching devices
  useEffect(() => {
    if (typeof window !== "undefined" && isOpen) {
      let savedPhone = "";
      try {
        const storedProfile = localStorage.getItem("oneuk_customer_profile");
        if (storedProfile) {
          const parsed = JSON.parse(storedProfile);
          if (parsed.phone) {
            savedPhone = parsed.phone;
            setProfilePhone(parsed.phone);
          }
        }

        const stored = localStorage.getItem("oneuk_recent_orders");
        if (stored) {
          const list = JSON.parse(stored);
          setRecentOrders(list);
          if ((!Array.isArray(list) || list.length === 0) && savedPhone) {
            syncOrdersForPhone(savedPhone);
          }
        } else if (savedPhone) {
          syncOrdersForPhone(savedPhone);
        }
      } catch (e) {
        console.warn("Failed to load local orders:", e);
      }
    }
  }, [isOpen]);

  // Handle ESC key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearchLoading(true);
    setSearchError(null);
    setSearchResult(null);

    const res = await lookupCustomerOrder(searchQuery.trim());
    setSearchLoading(false);

    if (res.success && res.orders) {
      setSearchResult(res.orders);
      mergeAndSaveOrders(res.orders);
    } else {
      setSearchError(res.message || "No orders found.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity animate-in fade-in duration-200 cursor-pointer"
        aria-hidden="true"
      />

      <div className="fixed inset-x-0 bottom-0 sm:inset-y-0 sm:left-auto sm:right-0 max-w-full flex flex-col justify-end sm:justify-start">
        <div className="w-full sm:w-screen sm:max-w-md bg-[#073B2E] shadow-2xl flex flex-col rounded-t-xl sm:rounded-none max-h-[92vh] sm:max-h-full overflow-hidden animate-in slide-in-from-bottom sm:slide-in-from-right duration-250">
          
          {/* Top Heading Area: Forest Green (#073B2E) - Sleek compact single line */}
          <div className="px-3.5 py-2.5 sm:px-4 sm:py-2.5 flex items-center justify-between text-white flex-shrink-0 bg-[#073B2E]">
            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer active:scale-95"
                aria-label="Back"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-white" />
              </button>
              <h2 className="text-xs sm:text-sm font-bold text-white truncate leading-none">
                Orders & Pickups
              </h2>
            </div>

            <div className="w-7 h-7" />
          </div>

          {/* Body Content */}
          <div className="flex-1 bg-white overflow-y-auto p-4 sm:p-5 space-y-4">
            {/* Recent Orders Section */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-bold text-slate-700">
                  Recent Orders
                </h3>
                {recentOrders.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAllRecentOrders}
                    className="text-[11px] font-semibold text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    Clear history
                  </button>
                )}
              </div>

              {recentOrders.length > 0 ? (
                <div className="space-y-3">
                  {recentOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:border-slate-300 transition-all space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-[#E8F5E9] text-[#073B2E] border border-emerald-200/80">
                            #{ord.code || "---"}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-500 flex items-center gap-1">
                            {ord.orderType === "delivery" ? (
                              <>
                                <Truck className="w-3 h-3 text-[#073B2E]" />
                                <span>Delivery</span>
                              </>
                            ) : (
                              <>
                                <Store className="w-3 h-3 text-[#073B2E]" />
                                <span>Store Pickup</span>
                              </>
                            )}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-[#073B2E]">
                            £{Number(ord.total || 0).toFixed(2)}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => removeRecentOrder(ord.id, e)}
                            title="Remove from saved orders"
                            className="text-slate-300 hover:text-rose-500 p-0.5 rounded transition-colors active:scale-95 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {ord.stores && ord.stores.length > 0 && (
                        <p className="text-xs text-slate-700 font-medium truncate">
                          From: {ord.stores.join(", ")}
                        </p>
                      )}

                      <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                        <span className="text-[10px] text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-300" />
                          {new Date(ord.createdAt).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>

                        <Link
                          href={`/order/${ord.id}`}
                          onClick={onClose}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#073B2E] hover:text-[#052C22] transition-colors"
                        >
                          <QrCode className="w-3.5 h-3.5 text-[#C5A059]" />
                          <span>Show QR Code</span>
                          <ChevronRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-[#F9FAF7] border border-slate-200/80 text-center space-y-1.5">
                  <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center mx-auto text-slate-400 border border-slate-200/60 shadow-2xs">
                    <ClipboardList className="w-4 h-4" />
                  </div>
                  <p className="text-xs font-bold text-slate-800">
                    No active orders
                  </p>
                  <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                    Your till pickup QR codes appear here after placing an order.
                  </p>
                  {profilePhone ? (
                    <button
                      type="button"
                      onClick={() => syncOrdersForPhone(profilePhone)}
                      disabled={searchLoading}
                      className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#E8F5E9] border border-emerald-200/80 text-xs font-bold text-[#073B2E] hover:bg-emerald-100 transition-all active:scale-95 cursor-pointer mx-auto"
                    >
                      {searchLoading ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>Checking {profilePhone}...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3 h-3 text-[#073B2E]" />
                          <span>Sync orders for {profilePhone}</span>
                        </>
                      )}
                    </button>
                  ) : null}
                </div>
              )}
            </div>

            {/* Quick Order Lookup by Phone or Code (Decluttered with non-displacing info trigger) */}
            <div className="pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-xs font-bold text-slate-700">
                    Lookup an Order
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowLookupInfo((prev) => !prev)}
                    className="w-4 h-4 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Order lookup info"
                    title="Lookup info"
                  >
                    <Info className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>

              {showLookupInfo && (
                <p className="text-[10px] text-slate-500 bg-[#F9FAF7] p-2 rounded-xl border border-slate-200/80 mb-2 animate-in fade-in duration-150">
                  Ordered on another device? Enter your 4-digit pickup code or mobile number used at checkout.
                </p>
              )}

              <form onSubmit={handleSearch} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="4-digit code or mobile number"
                    className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#F9FAF7] border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#073B2E] focus:bg-white transition-all font-medium"
                  />
                </div>
                <button
                  type="submit"
                  disabled={searchLoading || !searchQuery.trim()}
                  className="h-9 px-4 rounded-xl bg-[#073B2E] hover:bg-[#052C22] disabled:opacity-50 text-white font-bold text-xs shadow-xs transition-all active:scale-95 cursor-pointer flex items-center justify-center flex-shrink-0"
                >
                  {searchLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    "Find"
                  )}
                </button>
              </form>

              {searchError && (
                <p className="mt-2 text-[11px] font-semibold text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  {searchError}
                </p>
              )}

              {searchResult && searchResult.length > 0 && (
                <div className="mt-3 space-y-2">
                  <p className="text-[11px] font-bold text-emerald-800">
                    Found {searchResult.length} matching order(s):
                  </p>
                  {searchResult.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200 flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            #{ord.pickup_code}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            (£{Number(ord.grand_total || 0).toFixed(2)})
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500">
                          {new Date(ord.created_at).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>

                      <Link
                        href={`/order/${ord.id}`}
                        onClick={onClose}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#073B2E] hover:bg-[#052C22] text-white text-xs font-bold shadow-2xs active:scale-95 transition-all"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>Open QR</span>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
