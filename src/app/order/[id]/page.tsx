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
          <OneUKLogo size="sm" />
          <div className="w-16" />
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 space-y-6">
        {/* Top Status Card */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 text-center space-y-3.5 shadow-sm relative overflow-hidden">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200/60">
            <CheckCircle2 className="w-4 h-4 text-[#073B2E]" />
            <span>{isDelivery ? "Home delivery booked" : "Collection booking confirmed"}</span>
          </div>

          {/* Collection Code Block */}
          <div className="bg-[#E8F5E9]/60 rounded-xl border border-emerald-200/80 py-4 px-5 space-y-1">
            <div className="font-mono text-4xl sm:text-5xl font-black text-[#073B2E] tracking-wider">
              #{checkout.pickup_code}
            </div>
            <p className="text-xs font-semibold text-slate-700">
              {checkout.customer_name}
            </p>
          </div>

          {/* Delivery Details or QR Code */}
          {isDelivery ? (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-left space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <Truck className="w-4 h-4 text-[#073B2E]" />
                <span>Delivering to your address</span>
              </div>
              <p className="text-xs text-slate-700 font-medium pl-6">
                {checkout.delivery_address}, <span className="uppercase font-mono font-bold">{checkout.delivery_postcode}</span>
              </p>
              <div className="pl-6 text-[11px] text-slate-500">
                Delivery window: <strong>{checkout.pickup_time}</strong>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center pt-1 pb-1">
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
          )}

          {/* Payment disclosure banner (clean, minimal, non-alarmist) */}
          {isDelivery ? (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-left flex items-center justify-between text-xs">
              <span className="text-slate-600 font-medium flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[#073B2E]" />
                <span>Pay courier at door via card</span>
              </span>
              <span className="font-extrabold text-sm text-slate-800">
                £{Number(checkout.grand_total).toFixed(2)}
              </span>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-left flex items-center justify-between text-xs">
              <span className="text-slate-600 font-medium">
                Combined total to pay at shop counters
              </span>
              <span className="font-extrabold text-sm text-slate-800">
                £{Number(checkout.grand_total).toFixed(2)}
              </span>
            </div>
          )}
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

        {/* Back to Home Button */}
        <div className="pt-2 text-center">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200/90 font-bold text-xs transition-all active:scale-95 shadow-2xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-slate-400" />
            <span>Back to Marketplace</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
