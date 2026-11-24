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
  ArrowLeft,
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
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200 cursor-pointer"
        aria-hidden="true"
      />

      <div className="fixed inset-x-0 bottom-0 sm:inset-y-0 sm:left-auto sm:right-0 max-w-full flex flex-col justify-end sm:justify-start">
        <div className="w-full sm:w-screen sm:max-w-md bg-[#073B2E] shadow-2xl flex flex-col rounded-t-xl sm:rounded-none max-h-[92vh] sm:max-h-full overflow-hidden animate-in slide-in-from-bottom sm:slide-in-from-right duration-250">
          
          {/* Top Heading Area: Forest Green (#073B2E) matching reference mockup */}
          <div className="px-4 py-3 sm:px-5 sm:py-3.5 flex items-center justify-between text-white flex-shrink-0 bg-[#073B2E]">
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setIsCartOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer active:scale-95"
                aria-label="Back"
              >
                <ArrowLeft className="w-4 h-4 text-white" />
              </button>
              <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">Your Basket</h2>
            </div>

            {items.length > 0 && (
              <button
                onClick={clearCart}
                className="p-1.5 text-white/70 hover:text-white rounded-lg transition-colors cursor-pointer active:scale-95 flex items-center gap-1 text-xs"
                title="Clear entire basket"
                aria-label="Clear basket"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Main Body Content */}
          <div className="flex-1 bg-white flex flex-col overflow-hidden">
            {/* Cart Body */}
          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center border border-slate-100">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="text-sm font-bold text-[#073B2E]">Your basket is empty</h3>
              <p className="text-xs text-slate-500 max-w-xs">
                Compare local grocery prices on OneUK and add the cheapest items nearby.
              </p>
              <button
                onClick={() => setIsCartOpen(false)}
                className="mt-2 px-5 py-2.5 bg-[#073B2E] hover:bg-[#052C22] text-white rounded-xl text-xs font-bold shadow-xs active:scale-95 cursor-pointer transition-transform"
              >
                Start Browsing
              </button>
            </div>
          ) : (
            <>
              {/* Multi-Store Items List */}
              <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3.5 bg-slate-50/50">
                {storeGroups.map((group, groupIdx) => (
                  <div
                    key={group.storeId}
                    className="space-y-3"
                  >
                    {/* Store Info Card Matching Mockup */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center flex-shrink-0 text-[#073B2E]">
                          <Store className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-2 leading-snug" title={group.storeName}>
                            {group.storeName}
                          </h3>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5 whitespace-nowrap">
                            <span className="text-amber-500 font-bold whitespace-nowrap">★ 4.7</span>
                            <span className="text-slate-300">·</span>
                            <span className="whitespace-nowrap">{group.distanceMiles.toFixed(1)} mi away</span>
                          </div>
                        </div>
                      </div>

                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[10.5px] font-bold text-[#073B2E] flex-shrink-0 whitespace-nowrap">
                        Pickup Only
                      </span>
                    </div>

                    {/* Items Section Card */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs">
                      <div className="px-4 py-2.5 border-b border-slate-100 bg-[#FBFDFB] flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800">
                          Items ({group.items.reduce((s, it) => s + it.quantity, 0)})
                        </span>
                        <span className="text-xs font-black text-[#073B2E]">
                          £{group.subtotal.toFixed(2)}
                        </span>
                      </div>

                      <div className="divide-y divide-slate-100 p-2">
                        {group.items.map((item) => (
                          <div
                            key={item.inventoryId}
                            className="py-2.5 px-2 flex items-start justify-between gap-2.5 sm:gap-3"
                          >
                            {/* Product Info */}
                            <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 flex-1">
                              <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200/60 flex items-center justify-center flex-shrink-0 overflow-hidden mt-0.5">
                                {item.imageUrl ? (
                                  <img
                                    src={item.imageUrl}
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      (e.currentTarget as HTMLElement).style.display = "none";
                                    }}
                                  />
                                ) : (
                                  <span className="text-[#073B2E]">
                                    {getCategoryIcon(item.categoryIcon || "package", "w-5 h-5")}
                                  </span>
                                )}
                              </div>
                              <div className="min-w-0 flex-1 pr-1">
                                <h4 className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug break-words" title={item.name}>
                                  {item.name}
                                </h4>
                                <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500 font-medium mt-0.5">
                                  {item.packSize && <span>{item.packSize}</span>}
                                  {item.packSize && item.quantity > 1 && <span>·</span>}
                                  {item.quantity > 1 && <span>£{Number(item.price).toFixed(2)} ea</span>}
                                </div>
                              </div>
                            </div>

                            {/* Price & Mint Pill Stepper Controls */}
                            <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                              <span className="text-xs font-black text-slate-900 tracking-tight">
                                £{(Number(item.price) * item.quantity).toFixed(2)}
                              </span>

                              <div className="flex items-center gap-1 h-7 bg-emerald-50/80 border border-emerald-200/70 text-[#073B2E] rounded-full px-1.5 shadow-2xs">
                                <button
                                  onClick={() =>
                                    updateQuantity(item.inventoryId, item.quantity - 1)
                                  }
                                  className="w-5 h-5 rounded-full hover:bg-emerald-100 flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus className="w-2.5 h-2.5 text-[#073B2E]" />
                                </button>
                                <span className="text-xs font-extrabold px-1 min-w-[14px] text-center text-[#073B2E]">
                                  {item.quantity}
                                </span>
                                <button
                                  onClick={() =>
                                    updateQuantity(item.inventoryId, item.quantity + 1)
                                  }
                                  className="w-5 h-5 rounded-full hover:bg-emerald-100 flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                                  aria-label="Increase quantity"
                                >
                                  <Plus className="w-2.5 h-2.5 text-[#073B2E]" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Price Breakdown Card Matching Mockup */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2.5 shadow-2xs text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Subtotal ({totalItemCount} items)</span>
                    <span className="font-semibold text-slate-800">£{grandTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Pickup Fee</span>
                    <span className="font-bold text-emerald-700">£0.00</span>
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-sm">
                    <span className="font-bold text-slate-900">Total to Pay</span>
                    <span className="text-base font-black text-[#073B2E]">£{grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Collection Method Pill Card Matching Mockup */}
                {storeGroups[0] && (
                  <div className="p-3.5 bg-white rounded-2xl border border-slate-200/80 flex items-center justify-between gap-3 text-xs shadow-2xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center flex-shrink-0 text-[#073B2E]">
                        <ShoppingBag className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <span className="font-bold text-slate-900 block leading-tight">Collection</span>
                        <span className="text-[11px] text-slate-500 truncate block">
                          Same-day pickup from {storeGroups[0].storeName}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  </div>
                )}
              </div>

              {/* Sticky Footer Notice & Checkout */}
              <div className="p-4 sm:p-5 border-t border-slate-200/80 bg-white flex-shrink-0 shadow-lg">
                <Link
                  href="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full py-3.5 px-4 rounded-full bg-[#073B2E] hover:bg-[#052C22] text-white font-extrabold text-sm shadow-md hover:shadow-lg active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4 text-white" />
                </Link>
              </div>
            </>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
