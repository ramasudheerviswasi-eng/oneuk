import { redirect } from "next/navigation";
import { getCurrentStore } from "../actions";
import { createClient } from "@/lib/supabase/server";
import { InventoryManager } from "./InventoryManager";

export const dynamic = "force-dynamic";

export default async function StoreInventoryPage() {
  const store = await getCurrentStore();

  if (!store) {
    redirect("/store/login");
  }

  const supabase = await createClient();

  // 1. Fetch this store's active inventory items
  const { data: inventory } = await supabase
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
    .order("created_at", { ascending: false });

  // 2. Fetch all master products so the store owner can quickly add items
  const { data: masterProducts } = await supabase
    .from("master_products")
    .select("*")
    .order("category", { ascending: true })
    .order("name", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Your Shelf Inventory</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Update prices and stock availability in real-time. Changes reflect immediately in customer search.
        </p>
      </div>

      <InventoryManager
        storeId={store.id}
        initialInventory={inventory || []}
        masterProducts={masterProducts || []}
      />
    </div>
  );
}
