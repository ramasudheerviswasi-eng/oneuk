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

  // Fetch only this store's active inventory items (zero bulk master catalog dump)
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg sm:text-xl font-extrabold text-[#0F2747]">Inventory</h1>
        <span className="text-xs font-semibold text-slate-400">
          {inventory?.length || 0} items
        </span>
      </div>

      <InventoryManager
        storeId={store.id}
        initialInventory={inventory || []}
      />
    </div>
  );
}
