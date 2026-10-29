import { redirect } from "next/navigation";
import { getCurrentStore } from "../actions";
import { createClient } from "@/lib/supabase/server";
import { OrdersPipeline } from "./OrdersPipeline";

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
    <OrdersPipeline initialOrders={(orders as any) || []} storeId={store.id} />
  );
}
