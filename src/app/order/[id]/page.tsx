import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderQrCode } from "./OrderQrCode";
import { CopyCodeButton } from "./CopyCodeButton";
import { LiveOrderTracker } from "./LiveOrderTracker";
import { OneUKLogo } from "@/components/brand/OneUKLogo";
import {
  CheckCircle2,
  ShieldAlert,
  ArrowLeft,
  ChevronRight,
  Truck,
  MapPin,
  CreditCard,
  Store,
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
    notFound();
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
            className="flex items-center gap-1.5 text-xs font-bold text-[#0F2747] hover:text-[#0B8E3B] transition-colors"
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
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 text-center space-y-4 shadow-sm relative overflow-hidden">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200/60">
            <CheckCircle2 className="w-4 h-4 text-[#0B8E3B]" />
            {isDelivery ? "Home Delivery Booked" : "Collection Booking Confirmed"}
          </div>

          <div className="bg-emerald-50/50 rounded-2xl border border-emerald-100 p-5 space-y-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 block">
              {isDelivery ? "Your Delivery Order Code" : "Your Universal Collection Code"}
            </span>
            <div className="flex items-center justify-center gap-3">
              <span className="font-mono text-4xl sm:text-5xl font-black text-[#0B8E3B] tracking-wider">
                #{checkout.pickup_code}
              </span>
              <CopyCodeButton code={checkout.pickup_code} />
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Customer: <strong className="text-[#0F2747]">{checkout.customer_name}</strong> · {checkout.customer_phone}
            </p>
          </div>

          {/* Delivery Details or QR Code */}
          {isDelivery ? (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-left space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0F2747]">
                <Truck className="w-4 h-4 text-[#0B8E3B]" />
                <span>Delivering To Your Address</span>
              </div>
              <p className="text-xs text-slate-700 font-medium pl-6">
                {checkout.delivery_address}, <span className="uppercase font-mono font-bold">{checkout.delivery_postcode}</span>
              </p>
              <div className="pl-6 text-[11px] text-slate-500">
                Delivery window: <strong>{checkout.pickup_time}</strong>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center pt-1">
              <OrderQrCode
                value={`https://oneuk.co.uk/store/verify?code=${checkout.pickup_code}&orderId=${checkout.id}`}
                orderInfo={{
                  id: checkout.id,
                  code: checkout.pickup_code,
                  total: Number(checkout.grand_total || 0),
                  stores: storeOrders.map((so: any) => so.stores?.name).filter(Boolean),
                }}
              />
              <p className="text-[11px] text-slate-500 font-medium mt-2.5">
                Quote code <strong className="text-[#0F2747]">#{checkout.pickup_code}</strong> or let the cashier scan the QR at each shop till.
              </p>
            </div>
          )}

          {/* Payment disclosure banner */}
          {isDelivery ? (
            <div className="p-3.5 rounded-2xl bg-emerald-50/90 border border-emerald-200/80 text-left flex items-start gap-3">
              <CreditCard className="w-4 h-4 text-[#0B8E3B] flex-shrink-0 mt-0.5" />
              <div className="text-xs text-emerald-950 leading-relaxed">
                <span className="font-bold">Contactless payment at your door:</span> Our courier brings a pocket SumUp/Zettle reader. Tap your phone (Apple Pay / Google Pay) or debit card upon arrival. Total payable: <strong className="text-[#0F2747]">£{Number(checkout.grand_total).toFixed(2)}</strong>.
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/70 text-left flex items-start gap-3">
              <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900 leading-relaxed">
                <span className="font-bold">Pay at counter:</span> Settle each shop subtotal directly at their checkout counter using cash or card. Combined total to pay: <strong className="text-[#0F2747]">£{Number(checkout.grand_total).toFixed(2)}</strong>.
              </div>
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
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 transition-colors shadow-xs"
          >
            <span>Back to Marketplace Home</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    </div>
  );
}
