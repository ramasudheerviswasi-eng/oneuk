"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { getCategoryIcon } from "@/lib/icons";
import {
  ShoppingBag,
  X,
  Plus,
  Minus,
  Trash2,
  Store,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";

export function CartDrawer() {
  const {
    isCartOpen,
    setIsCartOpen,
    items,
    totalItemCount,
    grandTotal,
    storeGroups,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsCartOpen(false);
      }
    }
    if (isCartOpen) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity animate-in fade-in duration-200 cursor-pointer"
        aria-hidden="true"
      />

      <div className="fixed inset-x-0 bottom-0 sm:inset-y-0 sm:left-auto sm:right-0 max-w-full flex flex-col justify-end sm:justify-start">
        <div className="w-full sm:w-screen sm:max-w-md bg-white shadow-2xl flex flex-col rounded-t-3xl sm:rounded-none max-h-[90vh] sm:max-h-full overflow-hidden animate-in slide-in-from-bottom sm:slide-in-from-right duration-250">
          {/* Mobile Bottom Sheet Drag Handle */}
          <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mt-2.5 mb-1 sm:hidden flex-shrink-0" />

          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#0B8E3B] flex items-center justify-center flex-shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-[#0F2747]">Your Basket</h2>
                <p className="text-xs text-slate-500 font-medium">
                  {totalItemCount} {totalItemCount === 1 ? "item" : "items"} · {storeGroups.length} {storeGroups.length === 1 ? "local shop" : "local shops"}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsCartOpen(false)}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer active:scale-95"
              aria-label="Close basket"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Body */}
          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center border border-slate-100">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="text-sm font-bold text-[#0F2747]">Your basket is empty</h3>
              <p className="text-xs text-slate-500 max-w-xs">
                Compare local grocery prices on OneUK and add the cheapest items nearby.
              </p>
              <button
                onClick={() => setIsCartOpen(false)}
                className="mt-2 px-5 py-2.5 bg-[#0B8E3B] hover:bg-[#087531] text-white rounded-xl text-xs font-bold shadow-xs active:scale-95 cursor-pointer transition-transform"
              >
                Start Browsing
              </button>
            </div>
          ) : (
            <>
              {/* Walking Loop Cue for Multi-Store Baskets */}
              {storeGroups.length > 1 && (
                <div className="mx-4 mt-3 px-3 py-2 rounded-xl bg-emerald-50/70 border border-emerald-200/70 flex items-center justify-between text-xs flex-shrink-0">
                  <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                    <span>⚡ Optimized Walking Loop</span>
                  </div>
                  <span className="text-[11px] font-extrabold text-[#0B8E3B]">
                    ~{Math.round(storeGroups.length * 4)}m combined walk
                  </span>
                </div>
              )}

              {/* Multi-Store Items List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {storeGroups.map((group, groupIdx) => (
                  <div
                    key={group.storeId}
                    className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs"
                  >
                    {/* Store Title Bar */}
                    <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-5 h-5 rounded-md bg-[#0F2747] text-white text-[10px] font-black flex items-center justify-center flex-shrink-0">
                          {groupIdx + 1}
                        </span>
                        <span className="text-xs font-bold text-[#0F2747] break-words">
                          {group.storeName}
                        </span>
                        <span className="text-[10px] bg-white px-1.5 py-0.5 rounded-md text-slate-500 border border-slate-200/70 font-semibold flex-shrink-0">
                          {group.distanceMiles.toFixed(1)} mi
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-[#0B8E3B] flex-shrink-0">
                        £{group.subtotal.toFixed(2)}
                      </span>
                    </div>

                    {/* Store Item Rows */}
                    <div className="divide-y divide-slate-100 p-1.5">
                      {group.items.map((item) => (
                        <div
                          key={item.inventoryId}
                          className="py-2 px-2 flex items-center justify-between gap-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-white border border-slate-100 flex items-center justify-center flex-shrink-0 overflow-hidden shadow-2xs">
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.name}
                                  className="w-full h-full object-contain p-0.5"
                                  onError={(e) => {
                                    (e.currentTarget as HTMLElement).style.display = "none";
                                  }}
                                />
                              ) : (
                                <span className="text-[#0B8E3B]">
                                  {getCategoryIcon(item.categoryIcon || "package", "w-4 h-4")}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-[#0F2747] break-words leading-tight">
                                {item.name}
                              </h4>
                              <p className="text-[10px] text-slate-400 truncate">
                                {item.brand} {item.packSize ? `· ${item.packSize}` : ""}
                              </p>
                              <span className="text-xs font-black text-[#0F2747]">
                                £{Number(item.price).toFixed(2)}
                              </span>
                            </div>
                          </div>

                          {/* Quantity Controls */}
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <div className="flex items-center gap-1 h-7 bg-slate-100 text-slate-700 rounded-lg px-1 border border-slate-200/70">
                              <button
                                onClick={() =>
                                  updateQuantity(item.inventoryId, item.quantity - 1)
                                }
                                className="p-1 hover:bg-slate-200 rounded active:scale-90 transition-transform cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-2.5 h-2.5" />
                              </button>
                              <span className="text-xs font-bold px-1 min-w-[14px] text-center">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() =>
                                  updateQuantity(item.inventoryId, item.quantity + 1)
                                }
                                className="p-1 hover:bg-slate-200 rounded active:scale-90 transition-transform cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-2.5 h-2.5" />
                              </button>
                            </div>
                            <button
                              onClick={() => removeItem(item.inventoryId)}
                              className="p-1.5 text-slate-300 hover:text-rose-600 rounded-md active:scale-90 transition-all cursor-pointer"
                              title="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer Notice & Checkout */}
              <div className="p-4 sm:p-5 border-t border-slate-200/80 bg-white space-y-3.5 shadow-lg flex-shrink-0">
                {/* Pay on Pickup Reminder */}
                <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/70 flex items-start gap-2.5 text-[11px] text-amber-900">
                  <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>Zero online charges.</strong> Pay in-store at each shop counter. Your order is split so each shop prepares your items ahead.
                  </span>
                </div>

                {/* Grand Total */}
                <div className="flex items-baseline justify-between pt-0.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Grand Total ({totalItemCount} {totalItemCount === 1 ? "item" : "items"})
                  </span>
                  <span className="text-2xl font-black text-[#0F2747]">
                    £{grandTotal.toFixed(2)}
                  </span>
                </div>

                {/* Checkout Button */}
                <Link
                  href="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#0B8E3B] hover:bg-[#087531] text-white font-extrabold text-sm shadow-md hover:shadow-lg active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Proceed to Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
