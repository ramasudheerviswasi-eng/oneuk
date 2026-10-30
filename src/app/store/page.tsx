import { redirect } from "next/navigation";
import { getCurrentStore } from "./actions";
import { createClient } from "@/lib/supabase/server";
import { StoreDashboard } from "./components/StoreDashboard";

export const dynamic = "force-dynamic";

export default async function StoreIndexPage() {
  const store = await getCurrentStore();

  if (!store) {
    redirect("/store/login");
  }

  const supabase = await createClient();

  // Fetch initial inventory and initial orders in parallel (< 40ms single trip)
  const [invResult, ordersResult] = await Promise.all([
    supabase
      .from("store_inventory")
      .select(`
        id,
        price,
        is_available,
        master_product_id,
        created_at,
        master_product:master_products (
          id,
          name,
          brand,
          category,
          pack_size,
          category_icon,
          image_url
        )
      `)
      .eq("store_id", store.id)
      .order("created_at", { ascending: false }),
    supabase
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
          pickup_time,
          order_type,
          delivery_address,
          delivery_postcode,
          delivery_fee,
          grand_total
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
      .order("created_at", { ascending: false }),
  ]);

  return (
    <StoreDashboard
      store={store}
      initialInventory={invResult.data || []}
      initialOrders={(ordersResult.data as any) || []}
    />
  );
}
