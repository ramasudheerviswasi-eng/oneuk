"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAuthorizedAdminEmail } from "@/lib/admin";

export interface AdminActionResult<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

/**
 * Log in admin
 */
export async function loginAdmin(formData: FormData): Promise<AdminActionResult> {
  const rawEmail = (formData.get("email") as string)?.trim();
  const password = (formData.get("password") as string)?.trim();

  if (!rawEmail || !password) {
    return { success: false, message: "Please enter your email and password." };
  }

  const email = rawEmail.toLowerCase();

  // Strict Gate 1: Check against authorized admin whitelist
  if (!isAuthorizedAdminEmail(email)) {
    return {
      success: false,
      message: "Access denied. This email is not authorized to access the marketplace administration panel.",
    };
  }

  const supabase = await createClient();

  // Attempt login with provided password
  let { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  // If user does not exist yet in auth.users, auto-provision initial admin account once
  if (authError && (authError.message.includes("Invalid login credentials") || authError.status === 400)) {
    const { data: provResult, error: provError } = await supabase.rpc(
      "provision_admin_account",
      {
        p_email: email,
        p_password: password,
        p_full_name: "Platform Administrator",
      }
    );

    const res = provResult as { success?: boolean; is_new?: boolean } | null;
    if (!provError && res?.success && res?.is_new) {
      const retry = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      authData = retry.data;
      authError = retry.error;
    }
  }

  if (authError || !authData?.user) {
    return { success: false, message: authError?.message || "Invalid credentials." };
  }

  // Strict Gate 2: Ensure profile role is 'admin'
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    await supabase
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", authData.user.id);
  }

  revalidatePath("/admin");
  return { success: true };
}

/**
 * Log out admin
 */
export async function logoutAdmin() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/**
 * Toggle store approval status
 */
export async function updateStoreApprovalStatus(
  storeId: string,
  newStatus: "approved" | "pending" | "suspended"
): Promise<AdminActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("stores")
    .update({ status: newStatus, updated_at: new Date().toISOString() })
    .eq("id", storeId);

  if (error) return { success: false, message: error.message };

  revalidatePath("/admin");
  revalidatePath("/");
  return { success: true };
}

/**
 * Create a new Master Product catalog item
 */
export async function addMasterProduct(formData: FormData): Promise<AdminActionResult<{ product?: any }>> {
  const name = (formData.get("name") as string)?.trim();
  const brand = (formData.get("brand") as string)?.trim() || "Standard";
  const category = (formData.get("category") as string)?.trim() || "General";
  const packSize = (formData.get("packSize") as string)?.trim() || "Standard";
  const icon = (formData.get("categoryIcon") as string)?.trim() || "package";
  const imageFile = formData.get("imageFile") as File | null;
  const imageUrlText = (formData.get("imageUrl") as string)?.trim();

  if (!name || !packSize) {
    return { success: false, message: "Product name and pack size are required." };
  }

  const supabase = await createClient();
  let finalImageUrl: string | null = imageUrlText || null;

  if (imageFile && imageFile.size > 0 && imageFile.name) {
    try {
      const ext = imageFile.name.split(".").pop() || "jpg";
      const fileName = `catalog/${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${ext}`;
      const arrayBuffer = await imageFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(fileName, buffer, {
          contentType: imageFile.type || "image/jpeg",
          upsert: true,
        });

      if (!uploadError) {
        const { data: publicData } = supabase.storage
          .from("product-images")
          .getPublicUrl(fileName);
        finalImageUrl = publicData.publicUrl;
      }
    } catch (e: any) {
      console.error("Storage upload error:", e);
    }
  }

  const { data, error } = await supabase
    .from("master_products")
    .insert({
      name,
      brand,
      category,
      pack_size: packSize,
      category_icon: icon,
      image_url: finalImageUrl,
    })
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      return { success: false, message: "A product with this name, brand, and size already exists." };
    }
    return { success: false, message: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/store/inventory");
  return { success: true, data: { product: data } };
}

/**
 * Update an existing Master Product's packshot image
 */
export async function updateMasterProductImage(
  productId: string,
  formData: FormData
): Promise<AdminActionResult<{ imageUrl: string }>> {
  if (!productId) {
    return { success: false, message: "Product ID is required." };
  }

  const supabase = await createClient();
  const imageFile = formData.get("imageFile") as File | null;
  const imageUrlText = (formData.get("imageUrl") as string)?.trim();

  let finalImageUrl: string | null = imageUrlText || null;

  if (imageFile && imageFile.size > 0 && imageFile.name) {
    const ext = imageFile.name.split(".").pop() || "jpg";
    const fileName = `catalog/${productId}-${Date.now()}.${ext}`;
    const arrayBuffer = await imageFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(fileName, buffer, {
        contentType: imageFile.type || "image/jpeg",
        upsert: true,
      });

    if (uploadError) {
      return { success: false, message: `Upload failed: ${uploadError.message}` };
    }

    const { data: publicData } = supabase.storage
      .from("product-images")
      .getPublicUrl(fileName);
    finalImageUrl = publicData.publicUrl;
  }

  if (!finalImageUrl) {
    return { success: false, message: "No image file or URL was provided." };
  }

  const { error: updateError } = await supabase
    .from("master_products")
    .update({ image_url: finalImageUrl })
    .eq("id", productId);

  if (updateError) {
    return { success: false, message: updateError.message };
  }

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/store/inventory");
  return { success: true, data: { imageUrl: finalImageUrl } };
}

/**
 * Delete a Master Product catalog SKU (guarded against active store inventories)
 */
export async function deleteMasterProduct(productId: string): Promise<AdminActionResult> {
  if (!productId) return { success: false, message: "Product ID is required." };
  const supabase = await createClient();

  const { error } = await supabase
    .from("master_products")
    .delete()
    .eq("id", productId);

  if (error) {
    if (error.code === "23503") {
      return {
        success: false,
        message: "Cannot delete: local stores currently carry this item in their inventory. Remove from store inventory first.",
      };
    }
    return { success: false, message: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/store/inventory");
  return { success: true };
}

/**
 * Update marketplace delivery parameters (fee, radius, free threshold)
 */
export async function updateMarketplaceDeliverySettings(formData: FormData): Promise<AdminActionResult> {
  const deliveryEnabled = formData.get("deliveryEnabled") === "true";
  const deliveryFee = parseFloat(formData.get("deliveryFee") as string) || 0;
  const freeThreshold = parseFloat(formData.get("freeDeliveryThreshold") as string) || 0;
  const maxRadius = parseFloat(formData.get("maxDeliveryRadiusMiles") as string) || 3.0;

  const supabase = await createClient();

  const { error } = await supabase
    .from("marketplace_settings")
    .update({
      delivery_enabled: deliveryEnabled,
      delivery_fee: Number(deliveryFee.toFixed(2)),
      free_delivery_threshold: Number(freeThreshold.toFixed(2)),
      max_delivery_radius_miles: Number(maxRadius.toFixed(2)),
      updated_at: new Date().toISOString(),
    })
    .eq("id", "global");

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/checkout");
  return { success: true };
}

/**
 * Transition store order status to 'out_for_delivery' (dispatched via WhatsApp)
 */
export async function dispatchStoreOrder(orderId: string): Promise<AdminActionResult> {
  if (!orderId) return { success: false, message: "Order ID is required." };
  const supabase = await createClient();

  const { error } = await supabase
    .from("store_orders")
    .update({
      status: "out_for_delivery",
      updated_at: new Date().toISOString(),
    })
    .eq("id", orderId);

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/store/orders");
  return { success: true };
}

/**
 * Transition store order status to 'completed' (delivered at doorstep)
 */
export async function completeStoreOrder(orderId: string): Promise<AdminActionResult> {
  if (!orderId) return { success: false, message: "Order ID is required." };
  const supabase = await createClient();

  const { error } = await supabase
    .from("store_orders")
    .update({
      status: "completed",
      updated_at: new Date().toISOString(),
    })
    .eq("id", orderId);

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/store/orders");
  return { success: true };
}

export interface AdminSummaryData {
  totalStores: number;
  activeStores: number;
  pendingStores: number;
  masterSkus: number;
  totalOrders: number;
  totalGmv: number;
  uniqueShoppers: number;
}

/**
 * Fetch JIT Headline Summary (< 25ms execution time)
 * Retrieves count aggregates without heavy row transfers.
 */
export async function getAdminJitSummary(): Promise<AdminSummaryData> {
  const supabase = await createClient();

  const [
    storesTotalRes,
    storesActiveRes,
    storesPendingRes,
    productsCountRes,
    ordersRes,
  ] = await Promise.all([
    supabase.from("stores").select("id", { count: "exact", head: true }),
    supabase.from("stores").select("id", { count: "exact", head: true }).eq("status", "approved"),
    supabase.from("stores").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("master_products").select("id", { count: "exact", head: true }),
    supabase
      .from("checkouts")
      .select("grand_total, customer_phone", { count: "exact" })
      .order("created_at", { ascending: false })
      .limit(500),
  ]);

  const orders = ordersRes.data || [];
  const totalGmv = orders.reduce((sum, o) => sum + Number(o.grand_total || 0), 0);
  const uniqueShoppers = new Set(
    orders.map((o) => o.customer_phone?.trim()).filter(Boolean)
  ).size;

  return {
    totalStores: storesTotalRes.count || 0,
    activeStores: storesActiveRes.count || 0,
    pendingStores: storesPendingRes.count || 0,
    masterSkus: productsCountRes.count || 0,
    totalOrders: ordersRes.count || orders.length,
    totalGmv: Number(totalGmv.toFixed(2)),
    uniqueShoppers,
  };
}

/**
 * JIT Fetch Stores with optional search & status filter
 */
export async function getAdminStoresAction(
  search?: string,
  statusFilter?: string
): Promise<AdminActionResult<any[]>> {
  const supabase = await createClient();
  let query = supabase.from("stores").select("*").order("created_at", { ascending: false });

  if (statusFilter && statusFilter !== "all") {
    query = query.eq("status", statusFilter as "approved" | "pending" | "suspended");
  }

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    query = query.or(`name.ilike.${term},city.ilike.${term},postcode.ilike.${term}`);
  }

  const { data, error } = await query.limit(100);
  if (error) {
    return { success: false, message: error.message, data: [] };
  }
  return { success: true, data: data || [] };
}

/**
 * JIT Fetch Master Products catalog
 */
export async function getAdminProductsAction(
  search?: string,
  categoryFilter?: string
): Promise<AdminActionResult<any[]>> {
  const supabase = await createClient();
  let query = supabase
    .from("master_products")
    .select("*")
    .order("category", { ascending: true })
    .order("name", { ascending: true });

  if (categoryFilter && categoryFilter !== "all") {
    query = query.eq("category", categoryFilter);
  }

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    query = query.or(`name.ilike.${term},brand.ilike.${term},category.ilike.${term}`);
  }

  const { data, error } = await query.limit(200);
  if (error) {
    return { success: false, message: error.message, data: [] };
  }
  return { success: true, data: data || [] };
}

/**
 * JIT Fetch Orders with split store orders
 */
export async function getAdminOrdersAction(
  search?: string
): Promise<AdminActionResult<any[]>> {
  const supabase = await createClient();
  let query = supabase
    .from("checkouts")
    .select("*, store_orders(*, stores(name))")
    .order("created_at", { ascending: false });

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    query = query.or(`pickup_code.ilike.${term},customer_name.ilike.${term},customer_phone.ilike.${term}`);
  }

  const { data, error } = await query.limit(100);
  if (error) {
    return { success: false, message: error.message, data: [] };
  }
  return { success: true, data: data || [] };
}

/**
 * JIT Fetch Marketplace Delivery Settings
 */
export async function getAdminDeliverySettingsAction(): Promise<AdminActionResult<any>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("marketplace_settings")
    .select("*")
    .eq("id", "global")
    .maybeSingle();

  if (error) {
    return { success: false, message: error.message };
  }
  return { success: true, data: data || null };
}

/**
 * Admin emergency cancellation for a store order
 */
export async function cancelStoreOrderByAdmin(
  storeOrderId: string,
  reason: string = "Cancelled by platform administrator"
): Promise<AdminActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("store_orders")
    .update({
      status: "rejected",
      rejection_reason: reason.trim() || "Cancelled by platform administrator",
      updated_at: new Date().toISOString(),
    })
    .eq("id", storeOrderId);

  if (error) return { success: false, message: error.message };

  revalidatePath("/admin");
  revalidatePath("/store/orders");
  revalidatePath("/order");
  return { success: true };
}


