import { redirect } from "next/navigation";
import { getCurrentStore } from "../actions";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { QrCode } from "lucide-react";
import { OrdersPipeline, StoreOrder } from "./OrdersPipeline";

export const dynamic = "force-dynamic";

export default async function StoreOrdersPage() {
  const store = await getCurrentStore();

  if (!store) {
    redirect("/store/login");
  }

  const supabase = await createClient();

  // Fetch orders for this store with checkout and items
  const { data: orders } = await supabase
    .from("store_orders")
    .select(`
      id,
      status,
      subtotal,
      rejection_reason,
      created_at,
      checkout:checkouts (
        pickup_code,
        customer_name,
        customer_phone,
        pickup_time
      ),
      order_items (
        id,
        product_name,
        pack_size,
        unit_price,
        quantity,
        line_total
      )
    `)
    .eq("store_id", store.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-extrabold text-[#0F2747]">Customer Pickups</h1>
          <p className="text-[11px] text-slate-400">Live queue & counter collection</p>
        </div>

        <Link
          href="/store/verify"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B8E3B] hover:bg-[#087531] text-white text-xs font-bold shadow-2xs active:scale-95 transition-all cursor-pointer flex-shrink-0"
        >
          <QrCode className="w-4 h-4" />
          <span>Scan QR</span>
        </Link>
      </div>

      <OrdersPipeline initialOrders={(orders as any) || []} storeId={store.id} />
    </div>
  );
}
