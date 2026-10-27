"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { placeMultiStoreOrder } from "./actions";
import { getCategoryIcon } from "@/lib/icons";
import { OneUKLogo } from "@/components/brand/OneUKLogo";
import {
  ShoppingBag,
  Store,
  Clock,
  User,
  Phone,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  ChevronLeft,
  Loader2,
  CheckCircle2,
} from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, storeGroups, grandTotal, totalItemCount, clearCart } = useCart();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pickupTime, setPickupTime] = useState("Today within 1-2 hours");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const timeOptions = [
    "Today within 1-2 hours",
    "Today 16:00 - 17:00",
    "Today 17:00 - 18:00",
    "Today 18:00 - 19:00",
    "Tomorrow Morning",
  ];

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setErrorMsg("Please enter your name and contact phone number.");
      return;
    }

    if (items.length === 0) {
      setErrorMsg("Your cart is empty.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    const payload = items.map((i) => ({
      inventoryId: i.inventoryId,
      masterProductId: i.masterProductId,
      name: i.name,
      brand: i.brand,
      packSize: i.packSize,
      price: i.price,
      quantity: i.quantity,
      storeId: i.storeId,
      storeName: i.storeName,
    }));

    const result = await placeMultiStoreOrder(name, phone, pickupTime, payload);

    if (result.success && result.checkoutId) {
      clearCart();
      router.push(`/order/${result.checkoutId}`);
    } else {
      setErrorMsg(result.message || "Failed to place order. Please try again.");
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 max-w-md w-full text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-[#0B8E3B] flex items-center justify-center mx-auto border border-emerald-100">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-[#0F2747]">Your basket is empty</h2>
          <p className="text-xs text-slate-500">
            You don't have any grocery items in your basket to book for collection.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0B8E3B] hover:bg-[#087531] text-white font-bold text-xs shadow-xs active:scale-95 transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Price Comparison
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Checkout Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-bold text-[#0F2747] hover:text-[#0B8E3B] transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Store Feed</span>
          </Link>
          <OneUKLogo size="sm" />
          <div className="w-16" />
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left Column: Collection Form (7 cols) */}
          <div className="md:col-span-7 space-y-5">
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Collection & Pickup Details
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Each store will prepare your items for in-person pickup.
              </p>
            </div>

            {/* Zero-Payment Explicit Disclosure */}
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/90 flex items-start gap-3 shadow-2xs">
              <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900 space-y-1">
                <p className="font-bold">Pay in-store at collection</p>
                <p className="text-amber-800/90 leading-relaxed">
                  No online payment is processed here. You will pay each individual store in cash or card when collecting your order.
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCheckout} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Your Full Name *
                </label>
                <div className="mt-1 relative rounded-xl shadow-2xs">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sarah Miller"
                    className="block w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 rounded-xl border border-slate-300 focus:border-[#0B8E3B] focus:ring-4 focus:ring-[#0B8E3B]/10 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Mobile Phone Number * (For Pickup Verification)
                </label>
                <div className="mt-1 relative rounded-xl shadow-2xs">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="07123 456789"
                    className="block w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 rounded-xl border border-slate-300 focus:border-[#0B8E3B] focus:ring-4 focus:ring-[#0B8E3B]/10 focus:outline-none font-mono transition-all"
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  The store uses this number if an item is out of stock.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                  Estimated Pickup Time *
                </label>
                <div className="space-y-1.5">
                  {timeOptions.map((opt) => (
                    <label
                      key={opt}
                      className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer text-xs transition-colors ${
                        pickupTime === opt
                          ? "bg-emerald-50/80 border-[#0B8E3B] text-[#0B8E3B] font-bold"
                          : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#0B8E3B]" />
                        <span>{opt}</span>
                      </div>
                      <input
                        type="radio"
                        name="pickupTime"
                        value={opt}
                        checked={pickupTime === opt}
                        onChange={() => setPickupTime(opt)}
                        className="text-[#0B8E3B] focus:ring-0"
                      />
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#0B8E3B] hover:bg-[#087531] text-white font-black text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Splitting Order & Booking...
                    </>
                  ) : (
                    <>
                      <span>Confirm & Book Pickup</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Order Summary (5 cols) */}
          <div className="md:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-[#0F2747]">
                  Order Summary ({totalItemCount} items)
                </h2>
                <span className="text-[11px] text-[#0B8E3B] font-bold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                  {storeGroups.length} {storeGroups.length === 1 ? "Stop" : "Stops"}
                </span>
              </div>

              {/* Grouped Stores */}
              <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                {storeGroups.map((group) => (
                  <div
                    key={group.storeId}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-bold text-slate-900">
                        <Store className="w-3.5 h-3.5 text-[#0B8E3B]" />
                        <span className="truncate">{group.storeName}</span>
                      </div>
                      <span className="font-extrabold text-[#0B8E3B]">
                        £{group.subtotal.toFixed(2)}
                      </span>
                    </div>

                    <div className="space-y-1 pl-4 border-l border-slate-200">
                      {group.items.map((item) => (
                        <div
                          key={item.inventoryId}
                          className="flex justify-between text-slate-600 text-[11px]"
                        >
                          <span className="truncate">
                            {item.quantity}x {item.name} ({item.packSize})
                          </span>
                          <span className="font-semibold text-slate-800">
                            £{(Number(item.price) * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Grand Total */}
              <div className="border-t border-slate-200 pt-3 flex items-baseline justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Total to Pay at Shops
                </span>
                <span className="text-2xl font-black text-[#0F2747]">
                  £{grandTotal.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200/80 text-[11px] text-emerald-900 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#0B8E3B] flex-shrink-0 mt-0.5" />
              <span>
                You will receive a single <strong>4-digit Collection Code</strong> to show across all stores.
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
