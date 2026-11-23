import React from "react";
import Link from "next/link";
import { OrderQrCode } from "./OrderQrCode";
import { LiveOrderTracker } from "./LiveOrderTracker";
import { OrderNotFoundState } from "./OrderNotFoundState";
import { OneUKLogo } from "@/components/brand/OneUKLogo";
import {
  CheckCircle2,
  ArrowLeft,
  Truck,
  CreditCard,
} from "lucide-react";

import { getCheckoutStatus } from "@/app/checkout/actions";

export const dynamic = "force-dynamic";

interface OrderPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderConfirmationPage({ params }: OrderPageProps) {
  const { id } = await params;
  const { success, checkout, storeOrders: fetchedOrders } = await getCheckoutStatus(id);

  if (!success || !checkout) {
    return <OrderNotFoundState orderId={id} />;
  }

  const storeOrders = fetchedOrders || [];
  const isDelivery = checkout.order_type === "delivery";

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-bold text-slate-800 hover:text-[#073B2E] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Storefront</span>
          </Link>
          <OneUKLogo variant="icon" size="sm" />
          <div className="w-16" />
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 space-y-5">
        {/* Top Status Card Matching Mockup */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-7 text-center space-y-4 shadow-sm relative overflow-hidden">
          {/* Circular Green Checkmark Header */}
          <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-[#073B2E] shadow-2xs">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Order Confirmed!
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Your order has been placed successfully. Order ID{" "}
              <strong className="text-[#073B2E] font-bold">#{checkout.pickup_code}</strong>
            </p>
          </div>

          {/* Store Card Matching Reference Screen 7 */}
          {storeOrders[0]?.stores && (
            <div className="bg-[#FBFDFB] rounded-2xl border border-slate-200/80 p-3.5 flex items-center justify-between gap-3 text-left">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white border border-emerald-100 flex items-center justify-center flex-shrink-0 text-[#073B2E] shadow-2xs">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                    {storeOrders[0].stores.name}
                    {storeOrders.length > 1 && ` (+${storeOrders.length - 1} more)`}
                  </h3>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                    <span className="text-amber-500 font-bold">★ 4.7</span>
                    <span>·</span>
                    <span>0.6 miles away</span>
                  </div>
                </div>
              </div>

              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[10.5px] font-bold text-[#073B2E] flex-shrink-0">
                {isDelivery ? "Delivery" : "Pickup Only"}
              </span>
            </div>
          )}

          {/* Pickup / Delivery Window Card */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-left space-y-1.5 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium">Pickup Method:</span>
              <span className="font-bold text-slate-900">{isDelivery ? "Local Delivery" : "Pickup Only"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium">Time Window:</span>
              <span className="font-bold text-[#073B2E]">{checkout.pickup_time}</span>
            </div>
          </div>

          {/* QR Code Section */}
          {!isDelivery && (
            <div className="pt-2 pb-1 space-y-2">
              <h3 className="text-xs font-bold text-slate-700">Your Pickup QR Code</h3>
              <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                Show this QR code at the counter to collect your order instantly.
              </p>
              <div className="flex flex-col items-center justify-center pt-2">
                <OrderQrCode
                  value={`https://oneuk.co.uk/store/verify?code=${checkout.pickup_code}&orderId=${checkout.id}`}
                  orderInfo={{
                    id: checkout.id,
                    code: checkout.pickup_code,
                    total: Number(checkout.grand_total || 0),
                    stores: storeOrders.map((so: any) => so.stores?.name).filter(Boolean),
                  }}
                />
              </div>
            </div>
          )}

          {/* Delivery Details */}
          {isDelivery && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-left space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <Truck className="w-4 h-4 text-[#073B2E]" />
                <span>Delivering to your address</span>
              </div>
              <p className="text-xs text-slate-700 font-medium pl-6">
                {checkout.delivery_address}, <span className="uppercase font-mono font-bold">{checkout.delivery_postcode}</span>
              </p>
            </div>
          )}

          {/* Payment disclosure banner */}
          <div className="p-3.5 rounded-2xl bg-[#E8F5E9]/50 border border-emerald-200/70 text-left flex items-center justify-between text-xs">
            <span className="text-slate-700 font-semibold flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#073B2E]" />
              <span>{isDelivery ? "Pay courier upon arrival" : "Total to pay at counter"}</span>
            </span>
            <span className="font-black text-base text-[#073B2E]">
              £{Number(checkout.grand_total).toFixed(2)}
            </span>
          </div>
        </div>

        {/* Live Order Tracker */}
        <LiveOrderTracker
          checkoutId={checkout.id}
          pickupTime={checkout.pickup_time}
          orderType={checkout.order_type as any}
          deliveryAddress={checkout.delivery_address || undefined}
          deliveryFee={checkout.delivery_fee ? Number(checkout.delivery_fee) : 0}
          initialStoreOrders={(storeOrders as any) || []}
        />

        {/* Continue Shopping Button Matching Reference Screen 7 */}
        <div className="pt-2 text-center">
          <Link
            href="/"
            className="w-full py-3.5 sm:py-4 px-6 rounded-full bg-[#073B2E] hover:bg-[#052C22] text-white font-extrabold text-sm shadow-md transition-all active:scale-98 cursor-pointer flex items-center justify-center gap-2"
          >
            <span>Continue Shopping</span>
            <ArrowLeft className="w-4 h-4 rotate-180 text-white" />
          </Link>
        </div>
      </main>
    </div>
  );
}
