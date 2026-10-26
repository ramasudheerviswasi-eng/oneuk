import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OrderQrCode } from "./OrderQrCode";
import {
  CheckCircle2,
  Store,
  MapPin,
  Clock,
  Phone,
  ShieldAlert,
  ArrowLeft,
  ChevronRight,
  ShoppingBag,
} from "lucide-react";

export const dynamic = "force-dynamic";

interface OrderPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderConfirmationPage({ params }: OrderPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  // Fetch parent checkout with child store orders and items
  const { data: checkout } = await supabase
    .from("checkouts")
    .select(`
      id,
      pickup_code,
      customer_name,
      customer_phone,
      pickup_time,
      grand_total,
      created_at,
      store_orders (
        id,
        status,
        subtotal,
        rejection_reason,
        stores (
          id,
          name,
          address_line1,
          city,
          postcode,
          phone
        ),
        order_items (
          id,
          product_name,
          product_brand,
          pack_size,
          unit_price,
          quantity,
          line_total
        )
      )
    `)
    .eq("id", id)
    .single();

  if (!checkout) {
    notFound();
  }

  const storeOrders = checkout.store_orders || [];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Home</span>
          </Link>
          <span className="text-sm font-bold text-slate-900">
            Booking Confirmation
          </span>
          <div className="w-12" />
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 space-y-6">
        {/* Top Collection Card (Argos / McDonald's Style) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 text-center space-y-4 shadow-sm relative overflow-hidden">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200/60">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Booking Confirmed & Sent to Stores
          </div>

          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Your Universal Collection Code
            </span>
            <div className="mt-1">
              <span className="font-mono text-4xl sm:text-5xl font-black text-blue-600 tracking-wider">
                #{checkout.pickup_code}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Name: <strong>{checkout.customer_name}</strong> • Phone: {checkout.customer_phone}
            </p>
          </div>

          {/* QR Code */}
          <div className="flex flex-col items-center justify-center pt-2">
            <OrderQrCode
              value={`https://oneuk.co.uk/store/verify?code=${checkout.pickup_code}&orderId=${checkout.id}`}
            />
            <p className="text-[11px] text-slate-400 mt-2">
              Say code <strong>#{checkout.pickup_code}</strong> or show QR code at each shop till.
            </p>
          </div>

          {/* Pay on collection banner */}
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/70 text-left flex items-start gap-3">
            <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900">
              <span className="font-bold">Payment Reminder:</span> Pay each shop directly at the counter upon collecting your items. Total across all stores: <strong>£{Number(checkout.grand_total).toFixed(2)}</strong>.
            </div>
          </div>
        </div>

        {/* Multi-Store Trip Breakdown */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600">
              Collection Stops ({storeOrders.length})
            </h2>
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              Pickup: {checkout.pickup_time}
            </span>
          </div>

          <div className="space-y-3">
            {storeOrders.map((so, idx) => {
              const store = so.stores as any;
              const items = so.order_items || [];

              const statusColor =
                so.status === "ready"
                  ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                  : so.status === "accepted"
                  ? "bg-blue-100 text-blue-800 border-blue-200"
                  : so.status === "completed"
                  ? "bg-slate-100 text-slate-700 border-slate-200"
                  : "bg-amber-100 text-amber-800 border-amber-200";

              const statusLabel =
                so.status === "ready"
                  ? "Ready for Pickup"
                  : so.status === "accepted"
                  ? "Order Accepted & Packing"
                  : so.status === "completed"
                  ? "Collected"
                  : "Pending Store Confirmation";

              return (
                <div
                  key={so.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-start gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">
                        {idx + 1}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 leading-tight">
                          {store?.name || "Local Store"}
                        </h3>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          {store?.address_line1}, {store?.postcode}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${statusColor}`}
                    >
                      {statusLabel}
                    </span>
                  </div>

                  {/* Items from this store */}
                  <div className="space-y-1.5 pl-3 border-l-2 border-blue-100 text-xs">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex justify-between text-slate-700 text-xs"
                      >
                        <span>
                          {item.quantity}x {item.product_name} ({item.pack_size})
                        </span>
                        <span className="font-semibold text-slate-900">
                          £{Number(item.line_total).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Store Subtotal to pay */}
                  <div className="border-t border-slate-100 pt-2.5 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Pay at this store:</span>
                    <span className="font-extrabold text-sm text-slate-900">
                      £{Number(so.subtotal).toFixed(2)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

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
