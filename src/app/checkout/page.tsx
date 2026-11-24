"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { placeMultiStoreOrder, getMarketplaceSettings } from "./actions";
import { geocodeUkPostcode } from "@/lib/geo";
import { OneUKLogo } from "@/components/brand/OneUKLogo";
import { TermsAndPrivacyModal } from "@/components/common/TermsAndPrivacyModal";
import {
  ShoppingBag,
  Store,
  Clock,
  User,
  Phone,
  ShieldCheck,
  ArrowRight,
  ChevronLeft,
  Loader2,
  CheckCircle2,
  Truck,
  MapPin,
  CreditCard,
  AlertCircle,
} from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, storeGroups, grandTotal, totalItemCount, clearCart } = useCart();

  // Basic contact info
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pickupTime, setPickupTime] = useState("Today within 1-2 hours");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Delivery toggle & fields
  const [orderType, setOrderType] = useState<"pickup" | "delivery">("pickup");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryPostcode, setDeliveryPostcode] = useState("");
  const [postcodeValidating, setPostcodeValidating] = useState(false);
  const [postcodeError, setPostcodeError] = useState<string | null>(null);
  const [isTermsOpen, setIsTermsOpen] = useState(false);

  // Marketplace settings (fee, threshold, radius)
  const [settings, setSettings] = useState({
    delivery_enabled: true,
    delivery_fee: 2.5,
    free_delivery_threshold: 25.0,
    max_delivery_radius_miles: 3.0,
  });

  useEffect(() => {
    async function loadSettings() {
      try {
        const data = await getMarketplaceSettings();
        setSettings(data);
      } catch (err) {
        console.warn("Failed to load delivery settings:", err);
      }
    }
    loadSettings();

    // Auto-populate from saved customer profile
    if (typeof window !== "undefined") {
      try {
        const storedProfile = localStorage.getItem("oneuk_customer_profile");
        if (storedProfile) {
          const p = JSON.parse(storedProfile);
          if (p.name) setName(p.name);
          if (p.phone) setPhone(p.phone);
          if (p.address) setDeliveryAddress(p.address);
          if (p.postcode) setDeliveryPostcode(p.postcode);
        }
      } catch (err) {
        console.warn("Could not load customer profile:", err);
      }
    }
  }, []);

  const timeOptions = [
    "Today within 1-2 hours",
    "Today 16:00 - 17:00",
    "Today 17:00 - 18:00",
    "Today 18:00 - 19:00",
    "Tomorrow Morning",
  ];

  // Calculate delivery fee (threshold must be > 0 to offer free delivery; 0 means free delivery is disabled)
  const isFreeDelivery =
    settings.free_delivery_threshold > 0 &&
    grandTotal >= settings.free_delivery_threshold;
  const deliveryFee = orderType === "delivery" ? (isFreeDelivery ? 0 : settings.delivery_fee) : 0;
  const finalPayableTotal = grandTotal + deliveryFee;

  // Check maximum store distance in current cart
  const maxCartDistance = storeGroups.reduce(
    (max, g) => Math.max(max, g.distanceMiles || 0),
    0
  );
  const isTooFarForDelivery =
    orderType === "delivery" && maxCartDistance > settings.max_delivery_radius_miles;

  async function handleValidatePostcode(postcodeToTest: string) {
    const clean = postcodeToTest.trim().toUpperCase();
    if (!clean || clean.length < 2) return;

    setPostcodeValidating(true);
    setPostcodeError(null);

    const geo = await geocodeUkPostcode(clean);
    setPostcodeValidating(false);

    if (!geo) {
      setPostcodeError("Could not verify UK postcode. Please check formatting (e.g. E1 6AN).");
    } else {
      setDeliveryPostcode(geo.postcode);
    }
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setErrorMsg("Please enter your name and contact phone number.");
      return;
    }

    if (orderType === "delivery") {
      if (!deliveryAddress.trim() || !deliveryPostcode.trim()) {
        setErrorMsg("Please provide your delivery address and UK postcode.");
        return;
      }

      if (isTooFarForDelivery) {
        setErrorMsg(
          `One of the stores in your basket is ${maxCartDistance.toFixed(
            1
          )} miles away. Our current delivery radius is ${settings.max_delivery_radius_miles.toFixed(
            1
          )} miles. Please switch to In-Store Pickup.`
        );
        return;
      }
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

    const result = await placeMultiStoreOrder(
      name,
      phone,
      pickupTime,
      payload,
      orderType,
      deliveryAddress,
      deliveryPostcode,
      deliveryFee
    );

    if (result.success && result.checkoutId) {
      if (typeof window !== "undefined") {
        try {
          const existing = JSON.parse(localStorage.getItem("oneuk_recent_orders") || "[]");
          const storeNames = Array.from(new Set(payload.map((p) => p.storeName)));
          const newOrder = {
            id: result.checkoutId,
            code: result.pickupCode || "",
            customerName: name,
            total: grandTotal,
            itemCount: totalItemCount,
            stores: storeNames,
            createdAt: new Date().toISOString(),
            orderType: orderType,
          };
          const updated = [newOrder, ...existing.filter((o: any) => o.id !== result.checkoutId)].slice(0, 10);
          localStorage.setItem("oneuk_recent_orders", JSON.stringify(updated));

          // Sync customer profile so subsequent checkouts are instant
          const updatedProfile = {
            name: name.trim(),
            phone: phone.trim(),
            address: deliveryAddress.trim(),
            postcode: deliveryPostcode.trim().toUpperCase(),
          };
          localStorage.setItem("oneuk_customer_profile", JSON.stringify(updatedProfile));
        } catch (e) {
          console.warn("Could not save order locally:", e);
        }
      }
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
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-[#073B2E] flex items-center justify-center mx-auto border border-emerald-100">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-[#0F2747]">Your basket is empty</h2>
          <p className="text-xs text-slate-500">
            You don't have any grocery items in your basket to book.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#073B2E] hover:bg-[#052C22] text-white font-bold text-xs shadow-xs active:scale-95 transition-all"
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
            className="flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#073B2E] transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Store Feed</span>
          </Link>
          <OneUKLogo variant="icon" size="sm" />
          <div className="w-16" />
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left Column: Fulfillment Details & Form (7 cols) */}
          <div className="md:col-span-7 space-y-4">
            {/* Store Banner Card Matching Mockup */}
            {storeGroups[0] && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center flex-shrink-0 text-[#073B2E]">
                    <Store className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {storeGroups[0].storeName}
                      {storeGroups.length > 1 && ` (+${storeGroups.length - 1} more)`}
                    </h3>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                      <span className="text-amber-500 font-bold">★ 4.7</span>
                      <span>·</span>
                      <span>{storeGroups[0].distanceMiles.toFixed(1)} miles away</span>
                    </div>
                  </div>
                </div>

                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[10.5px] font-bold text-[#073B2E] flex-shrink-0">
                  {orderType === "delivery" ? "Local Delivery" : "Pickup Only"}
                </span>
              </div>
            )}

            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Checkout & Fulfillment
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Choose between store pickup or local home delivery.
              </p>
            </div>

            {/* FULFILLMENT MODE TOGGLE: PICKUP VS DELIVERY */}
            <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-200/80 rounded-2xl border border-slate-300/80">
              <button
                type="button"
                onClick={() => setOrderType("pickup")}
                className={`py-3 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  orderType === "pickup"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Store className="w-4 h-4 text-[#073B2E]" />
                <span>Store Pickup (Free)</span>
              </button>

              <button
                type="button"
                onClick={() => setOrderType("delivery")}
                disabled={!settings.delivery_enabled}
                className={`py-3 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  orderType === "delivery"
                    ? "bg-white text-slate-900 shadow-sm"
                    : settings.delivery_enabled
                    ? "text-slate-600 hover:text-slate-900"
                    : "opacity-50 cursor-not-allowed text-slate-400"
                }`}
              >
                <Truck className="w-4 h-4 text-[#073B2E]" />
                <span>
                  Home Delivery {isFreeDelivery ? "(Free)" : `(£${settings.delivery_fee.toFixed(2)})`}
                </span>
              </button>
            </div>

            {/* DYNAMIC PAYMENT / SETTLEMENT NOTICE */}
            {orderType === "delivery" ? (
              <div className="p-3.5 rounded-2xl bg-emerald-50/90 border border-emerald-200/80 flex items-center gap-3 text-xs text-emerald-950">
                <CreditCard className="w-4 h-4 text-[#073B2E] flex-shrink-0" />
                <span className="font-medium">
                  Pay courier at your doorstep via contactless card or phone.
                </span>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3 text-xs text-slate-700">
                <Store className="w-4 h-4 text-[#073B2E] flex-shrink-0" />
                <span className="font-medium">
                  Pay each shop directly at the till counter upon collecting your bags.
                </span>
              </div>
            )}

            {/* RADIUS WARNING (IF APPLICABLE) */}
            {isTooFarForDelivery && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong>Address exceeds delivery radius:</strong> One of your shops is{" "}
                  {maxCartDistance.toFixed(1)} miles away. Max delivery limit is{" "}
                  {settings.max_delivery_radius_miles.toFixed(1)} miles. Please switch to Store Pickup.
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {errorMsg}
              </div>
            )}

            <form
              onSubmit={handleCheckout}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
            >
              {/* Recipient Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Full name *
                  </label>
                  <div className="mt-1 relative rounded-xl shadow-2xs">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Sarah Miller"
                      className="block w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 rounded-xl border border-slate-300 focus:border-[#073B2E] focus:ring-4 focus:ring-[#073B2E]/10 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Mobile phone number *
                  </label>
                  <div className="mt-1 relative rounded-xl shadow-2xs">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="07123 456789"
                      className="block w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 rounded-xl border border-slate-300 focus:border-[#073B2E] focus:ring-4 focus:ring-[#073B2E]/10 focus:outline-none font-mono transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* HOME DELIVERY ADDRESS FIELDS */}
              {orderType === "delivery" && (
                <div className="pt-2 border-t border-slate-100 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <MapPin className="w-4 h-4 text-[#073B2E]" />
                    <span>Delivery address</span>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Street address & flat / house number *
                    </label>
                    <input
                      type="text"
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="e.g. Flat 4B, 22 Commercial Street"
                      className="mt-1 block w-full px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 rounded-xl border border-slate-300 focus:border-[#073B2E] focus:ring-4 focus:ring-[#073B2E]/10 focus:outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      UK postcode *
                    </label>
                    <div className="mt-1 relative">
                      <input
                        type="text"
                        required
                        value={deliveryPostcode}
                        onChange={(e) => setDeliveryPostcode(e.target.value)}
                        onBlur={(e) => handleValidatePostcode(e.target.value)}
                        placeholder="e.g. E1 6AN"
                        className="block w-full px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 uppercase font-mono rounded-xl border border-slate-300 focus:border-[#073B2E] focus:ring-4 focus:ring-[#073B2E]/10 focus:outline-none transition-all"
                      />
                      {postcodeValidating && (
                        <div className="absolute right-3 top-3">
                          <Loader2 className="w-4 h-4 text-slate-400 animate-spin" />
                        </div>
                      )}
                    </div>
                    {postcodeError && (
                      <p className="text-[11px] text-rose-600 mt-1 font-medium">{postcodeError}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Time Preference */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  {orderType === "delivery" ? "Preferred delivery window *" : "Estimated pickup time *"}
                </label>
                <div className="space-y-1.5">
                  {timeOptions.map((opt) => (
                    <label
                      key={opt}
                      className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer text-xs transition-colors ${
                        pickupTime === opt
                          ? "bg-emerald-50/80 border-[#073B2E] text-[#073B2E] font-bold"
                          : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#073B2E]" />
                        <span>{opt}</span>
                      </div>
                      <input
                        type="radio"
                        name="pickupTime"
                        value={opt}
                        checked={pickupTime === opt}
                        onChange={() => setPickupTime(opt)}
                        className="text-[#073B2E] focus:ring-0"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2 space-y-2.5">
                <button
                  type="submit"
                  disabled={loading || isTooFarForDelivery}
                  className="w-full py-4 px-6 rounded-full bg-[#073B2E] hover:bg-[#052C22] text-white font-extrabold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer active:scale-98"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Processing Order...</span>
                    </>
                  ) : (
                    <>
                      <span>
                        {orderType === "delivery"
                          ? `Pay £${finalPayableTotal.toFixed(2)} & Book Delivery`
                          : `Pay £${grandTotal.toFixed(2)} & Book Pickup`}
                      </span>
                      <ArrowRight className="w-4 h-4 text-white" />
                    </>
                  )}
                </button>

                {/* Terms & Privacy Footnote */}
                <p className="text-[11px] text-slate-500 text-center leading-normal px-2">
                  By placing your order, you agree to OneUK&apos;s{" "}
                  <button
                    type="button"
                    onClick={() => setIsTermsOpen(true)}
                    className="font-bold text-[#073B2E] hover:underline underline-offset-2 cursor-pointer"
                  >
                    Terms &amp; Conditions
                  </button>{" "}
                  and{" "}
                  <button
                    type="button"
                    onClick={() => setIsTermsOpen(true)}
                    className="font-bold text-[#073B2E] hover:underline underline-offset-2 cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                  .
                </p>
              </div>
            </form>
          </div>

          {/* Right Column: Order Summary (5 cols) */}
          <div className="md:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900">
                  Order Summary ({totalItemCount} items)
                </h2>
                <span className="text-[11px] text-[#073B2E] font-bold bg-[#E8F5E9] px-2.5 py-0.5 rounded-full border border-emerald-200/80">
                  {storeGroups.length} {storeGroups.length === 1 ? "Shop" : "Shops"}
                </span>
              </div>

              {/* Grouped Stores */}
              <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
                {storeGroups.map((group) => (
                  <div
                    key={group.storeId}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-bold text-slate-900 min-w-0">
                        <Store className="w-3.5 h-3.5 text-[#073B2E] flex-shrink-0" />
                        <span className="truncate">{group.storeName}</span>
                        <span className="text-[10px] text-slate-400 font-normal">
                          ({group.distanceMiles.toFixed(1)} mi)
                        </span>
                      </div>
                      <span className="font-extrabold text-[#073B2E] flex-shrink-0">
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

              {/* Calculations Breakdown */}
              <div className="border-t border-slate-100 pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Groceries Subtotal</span>
                  <span className="font-semibold text-slate-800">£{grandTotal.toFixed(2)}</span>
                </div>

                {orderType === "delivery" && (
                  <div className="flex justify-between items-center text-slate-600">
                    <span className="flex items-center gap-1">
                      <Truck className="w-3.5 h-3.5 text-slate-400" />
                      <span>Delivery Fee</span>
                    </span>
                    {isFreeDelivery ? (
                      <span className="text-emerald-700 font-extrabold bg-emerald-50 px-2 py-0.5 rounded text-[11px]">
                        FREE (Over £{settings.free_delivery_threshold})
                      </span>
                    ) : (
                      <span className="font-semibold text-slate-800">
                        £{settings.delivery_fee.toFixed(2)}
                      </span>
                    )}
                  </div>
                )}

                <div className="border-t border-slate-200 pt-2 flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-slate-600">
                    {orderType === "delivery" ? "Total due on delivery" : "Total to pay in shops"}
                  </span>
                  <span className="text-2xl font-black text-slate-900">
                    £{finalPayableTotal.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200/80 text-[11px] text-emerald-900 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#073B2E] flex-shrink-0 mt-0.5" />
              <span>
                {orderType === "delivery"
                  ? "Our driver will arrive with a card machine. Have your card or phone ready."
                  : "You will receive a single 4-digit code to show across all shops at pickup."}
              </span>
            </div>
          </div>
        </div>
      </main>

      <TermsAndPrivacyModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
        initialSection="customer"
      />
    </div>
  );
}
