"use server";

import { createClient } from "@/lib/supabase/server";
import { geocodeUkPostcode } from "@/lib/geo";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { cache } from "react";

export interface ActionResult<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

/**
 * Register a new store owner and their physical store location.
 */
export async function registerStoreOwner(formData: FormData): Promise<ActionResult> {
  const email = (formData.get("email") as string)?.trim();
  const password = (formData.get("password") as string)?.trim();
  const fullName = (formData.get("fullName") as string)?.trim();
  const storeName = (formData.get("storeName") as string)?.trim();
  const addressLine1 = (formData.get("addressLine1") as string)?.trim();
  const city = (formData.get("city") as string)?.trim();
  const postcode = (formData.get("postcode") as string)?.trim();
  const phone = (formData.get("phone") as string)?.trim();

  if (!email || !password || !storeName || !postcode || !phone) {
    return { success: false, message: "Please fill in all required fields." };
  }

  // 1. Geocode the UK Postcode
  const geo = await geocodeUkPostcode(postcode);
  if (!geo) {
    return {
      success: false,
      message: "Invalid UK postcode. Please check the postcode and try again.",
    };
  }

  const supabase = await createClient();

  // 2. Register store owner account & store record atomically
  const { data: regResult, error: regError } = await supabase.rpc(
    "register_store_owner_account",
    {
      p_email: email,
      p_password: password,
      p_full_name: fullName,
      p_store_name: storeName,
      p_address_line1: addressLine1 || geo.city,
      p_city: city || geo.city,
      p_postcode: geo.postcode,
      p_lat: geo.lat,
      p_lng: geo.lng,
      p_phone: phone,
    }
  );

  if (regError) {
    return { success: false, message: regError.message || "Store registration failed." };
  }

  const res = regResult as any;
  if (!res.success) {
    return { success: false, message: res.message || "Store registration failed." };
  }

  // 3. Automatically sign in the user to establish session cookies
  const { error: loginError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (loginError) {
    return { success: false, message: `Account created, but sign in failed: ${loginError.message}` };
  }

  revalidatePath("/store");
  return { success: true };
}

/**
 * Log in store owner
 */
export async function loginStoreOwner(formData: FormData): Promise<ActionResult> {
  const email = (formData.get("email") as string)?.trim();
  const password = (formData.get("password") as string)?.trim();

  if (!email || !password) {
    return { success: false, message: "Please enter your email and password." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/store");
  return { success: true };
}

/**
 * Log out
 */
export async function logoutStoreOwner() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/store/login");
}

/**
 * Get active logged-in store for the current session (cached per request)
 */
export const getCurrentStore = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: store } = await supabase
    .from("stores")
    .select("*")
    .eq("owner_id", user.id)
    .single();

  return store;
});

/**
 * Add or update an inventory item
 */
export async function addInventoryItem(masterProductId: string, price: number): Promise<ActionResult> {
  const store = await getCurrentStore();
  if (!store) return { success: false, message: "Unauthorized store session." };

  if (price < 0) return { success: false, message: "Price cannot be negative." };

  const supabase = await createClient();
  const { error } = await supabase.from("store_inventory").upsert(
    {
      store_id: store.id,
      master_product_id: masterProductId,
      price,
      is_available: true,
    },
    { onConflict: "store_id, master_product_id" }
  );

  if (error) return { success: false, message: error.message };

  revalidatePath("/store/inventory");
  return { success: true };
}

/**
 * Toggle product availability (In Stock / Out of Stock)
 */
export async function toggleInventoryStock(inventoryId: string, isAvailable: boolean): Promise<ActionResult> {
  const store = await getCurrentStore();
  if (!store) return { success: false, message: "Unauthorized store session." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("store_inventory")
    .update({ is_available: isAvailable })
    .eq("id", inventoryId)
    .eq("store_id", store.id);

  if (error) return { success: false, message: error.message };

  revalidatePath("/store/inventory");
  return { success: true };
}

/**
 * Update product price
 */
export async function updateInventoryPrice(inventoryId: string, newPrice: number): Promise<ActionResult> {
  const store = await getCurrentStore();
  if (!store) return { success: false, message: "Unauthorized store session." };

  if (newPrice < 0) return { success: false, message: "Price cannot be negative." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("store_inventory")
    .update({ price: newPrice })
    .eq("id", inventoryId)
    .eq("store_id", store.id);

  if (error) return { success: false, message: error.message };

  revalidatePath("/store/inventory");
  return { success: true };
}

/**
 * Remove product from store shelf
 */
export async function deleteInventoryItem(inventoryId: string): Promise<ActionResult> {
  const store = await getCurrentStore();
  if (!store) return { success: false, message: "Unauthorized store session." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("store_inventory")
    .delete()
    .eq("id", inventoryId)
    .eq("store_id", store.id);

  if (error) return { success: false, message: error.message };

  revalidatePath("/store/inventory");
  return { success: true };
}

/**
 * Create a new custom Master Product if not present in default catalog, then immediately link to inventory
 */
export async function createAndAttachCustomProduct(
  name: string,
  brand: string,
  category: string,
  packSize: string,
  price: number
): Promise<ActionResult> {
  const store = await getCurrentStore();
  if (!store) return { success: false, message: "Unauthorized store session." };

  const supabase = await createClient();

  // Insert master product (or return existing)
  const { data: masterProduct, error: masterError } = await supabase
    .from("master_products")
    .insert({
      name: name.trim(),
      brand: brand.trim() || "Standard",
      category: category.trim() || "General",
      pack_size: packSize.trim() || "Standard",
      category_icon: "package",
    })
    .select()
    .single();

  if (masterError) {
    // If conflict, find the existing one
    const { data: existing } = await supabase
      .from("master_products")
      .select("id")
      .eq("name", name.trim())
      .eq("brand", brand.trim() || "Standard")
      .eq("pack_size", packSize.trim() || "Standard")
      .single();

    if (!existing) return { success: false, message: masterError.message };
    return addInventoryItem(existing.id, price);
  }

  return addInventoryItem(masterProduct.id, price);
}

/**
 * Update fulfillment status for a store order (pending -> accepted -> ready -> completed / rejected)
 */
export async function updateStoreOrderStatus(
  orderId: string,
  newStatus: "pending" | "accepted" | "ready" | "out_for_delivery" | "completed" | "rejected",
  rejectionReason?: string
): Promise<ActionResult> {
  const store = await getCurrentStore();
  if (!store) return { success: false, message: "Unauthorized store session." };

  const supabase = await createClient();
  const updateData: any = {
    status: newStatus,
    updated_at: new Date().toISOString(),
  };

  if (rejectionReason) {
    updateData.rejection_reason = rejectionReason;
  }

  const { error } = await supabase
    .from("store_orders")
    .update(updateData)
    .eq("id", orderId)
    .eq("store_id", store.id);

  if (error) return { success: false, message: error.message };

  revalidatePath("/store/orders");
  revalidatePath(`/order`);
  return { success: true };
}

/**
 * Periodically fetch latest incoming orders for a store
 */
export async function fetchLatestStoreOrders(storeId: string) {
  const store = await getCurrentStore();
  if (!store || store.id !== storeId) {
    return { success: false, message: "Unauthorized", orders: [] };
  }

  const supabase = await createClient();
  const { data: orders, error } = await supabase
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
    .order("created_at", { ascending: false });

  if (error) {
    return { success: false, message: error.message, orders: [] };
  }

  return { success: true, orders: orders as any || [] };
}

/**
 * JIT search canonical master catalog for inventory addition.
 * Loads on-demand only when store owner searches or opens product picker.
 */
export async function searchMasterCatalogAction(
  searchTerm?: string,
  limit = 50
): Promise<ActionResult<any[]>> {
  const supabase = await createClient();
  let query = supabase
    .from("master_products")
    .select("id, name, brand, category, pack_size, category_icon, image_url")
    .order("category", { ascending: true })
    .order("name", { ascending: true });

  if (searchTerm && searchTerm.trim()) {
    const term = `%${searchTerm.trim()}%`;
    query = query.or(`name.ilike.${term},brand.ilike.${term},category.ilike.${term}`);
  }

  const { data, error } = await query.limit(limit);
  if (error) {
    return { success: false, message: error.message, data: [] };
  }

  return { success: true, data: data || [] };
}

