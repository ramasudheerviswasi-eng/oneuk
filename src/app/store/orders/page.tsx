import { redirect } from "next/navigation";
import { getCurrentStore } from "../actions";
import { createClient } from "@/lib/supabase/server";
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
      <div>
        <h2 className="text-xl font-bold text-slate-900">Incoming Customer Pickups</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Verify 4-digit codes, manage packaging status, and collect payment at till.
        </p>
      </div>

      <OrdersPipeline initialOrders={(orders as any) || []} storeId={store.id} />
    </div>
  );
}
