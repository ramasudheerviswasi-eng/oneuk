"use client";

import React from "react";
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

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#0B8E3B] flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0F2747]">Your Basket</h2>
                <p className="text-xs text-slate-500">
                  {totalItemCount} {totalItemCount === 1 ? "item" : "items"} from{" "}
                  {storeGroups.length} {storeGroups.length === 1 ? "store" : "stores"}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Body */}
          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="text-sm font-semibold text-slate-800">Your cart is empty</h3>
              <p className="text-xs text-slate-500 max-w-xs">
                Compare local prices on OneUK and add the cheapest items nearby to your cart.
              </p>
              <button
                onClick={() => setIsCartOpen(false)}
                className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-500 shadow-xs"
              >
                Start Browsing
              </button>
            </div>
          ) : (
            <>
              {/* Multi-Store Items List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-5">
                {storeGroups.map((group) => (
                  <div
                    key={group.storeId}
                    className="bg-slate-50 rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs"
                  >
                    {/* Store Title Bar */}
                    <div className="p-3 bg-slate-100/80 border-b border-slate-200/60 flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <Store className="w-4 h-4 text-[#0B8E3B] flex-shrink-0" />
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {group.storeName}
                        </span>
                        <span className="text-[10px] bg-white px-2 py-0.5 rounded-full text-slate-600 border border-slate-200 font-medium">
                          {group.distanceMiles.toFixed(1)} mi
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-[#0B8E3B]">
                        Subtotal: £{group.subtotal.toFixed(2)}
                      </span>
                    </div>

                    {/* Store Item Rows */}
                    <div className="divide-y divide-slate-200/50 p-2">
                      {group.items.map((item) => (
                        <div
                          key={item.inventoryId}
                          className="py-2.5 px-2 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 flex items-center justify-center flex-shrink-0">
                              {getCategoryIcon(item.categoryIcon || "package", "w-4 h-4")}
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs font-semibold text-slate-900 truncate leading-tight">
                                {item.name}
                              </h4>
                              <p className="text-[10px] text-slate-500 truncate">
                                {item.brand} • {item.packSize}
                              </p>
                              <span className="text-xs font-bold text-blue-700">
                                £{Number(item.price).toFixed(2)}
                              </span>
                            </div>
                          </div>

                          {/* Quantity Controls */}
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <button
                              onClick={() =>
                                updateQuantity(item.inventoryId, item.quantity - 1)
                              }
                              className="w-6 h-6 rounded-md bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center text-xs transition-colors"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-bold text-slate-900 w-5 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(item.inventoryId, item.quantity + 1)
                              }
                              className="w-6 h-6 rounded-md bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center text-xs transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => removeItem(item.inventoryId)}
                              className="p-1 text-slate-300 hover:text-rose-600 ml-1 rounded-md"
                              title="Remove"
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
              <div className="p-4 sm:p-5 border-t border-slate-200 bg-white space-y-3.5 shadow-lg">
                {/* Pay on Pickup Reminder */}
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 flex items-start gap-2.5 text-[11px] text-amber-900">
                  <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>Pay upon pickup at each shop.</strong> Your order will be split automatically so each store prepares your items.
                  </span>
                </div>

                {/* Grand Total */}
                <div className="flex items-baseline justify-between pt-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Grand Total ({totalItemCount} items)
                  </span>
                  <span className="text-2xl font-black text-[#0F2747]">
                    £{grandTotal.toFixed(2)}
                  </span>
                </div>

                {/* Checkout Button */}
                <Link
                  href="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#0B8E3B] hover:bg-[#087531] text-white font-black text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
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
