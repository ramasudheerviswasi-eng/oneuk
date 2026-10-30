"use server";

import { createClient } from "@/lib/supabase/server";

export interface CheckoutItemPayload {
  inventoryId: string;
  masterProductId: string;
  name: string;
  brand: string;
  packSize: string;
  price: number;
  quantity: number;
  storeId: string;
  storeName: string;
}

export interface PlaceOrderResult {
  success: boolean;
  message?: string;
  checkoutId?: string;
  pickupCode?: string;
}

/**
 * Atomic Server Action: creates the parent checkout and splits into distinct store orders.
 */
export async function placeMultiStoreOrder(
  customerName: string,
  customerPhone: string,
  pickupTime: string,
  items: CheckoutItemPayload[],
  orderType: "pickup" | "delivery" = "pickup",
  deliveryAddress?: string,
  deliveryPostcode?: string,
  deliveryFee: number = 0
): Promise<PlaceOrderResult> {
  const cleanName = customerName?.trim();
  const cleanPhone = customerPhone?.trim();
  const cleanTime = pickupTime?.trim();

  if (!cleanName || !cleanPhone || !cleanTime) {
    return { success: false, message: "Please provide your name, phone, and time preference." };
  }

  if (orderType === "delivery" && (!deliveryAddress?.trim() || !deliveryPostcode?.trim())) {
    return { success: false, message: "Please provide your full delivery address and UK postcode." };
  }

  if (!items || items.length === 0) {
    return { success: false, message: "Your shopping cart is empty." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 1. Generate unique 4-digit pickup / delivery code (e.g. #4821)
  const pickupCode = Math.floor(1000 + Math.random() * 9000).toString();
  const safeDeliveryFee = orderType === "delivery" ? Number(deliveryFee.toFixed(2)) : 0;

  // 2. Call atomic place_multistore_checkout RPC (Single ACID transaction, supports anon guest & auth users)
  const { data: rpcData, error: rpcError } = await supabase.rpc("place_multistore_checkout", {
    p_customer_name: cleanName,
    p_customer_phone: cleanPhone,
    p_pickup_time: cleanTime,
    p_pickup_code: pickupCode,
    p_order_type: orderType,
    p_delivery_address: orderType === "delivery" ? deliveryAddress?.trim() : null,
    p_delivery_postcode: orderType === "delivery" ? deliveryPostcode?.trim().toUpperCase() : null,
    p_delivery_fee: safeDeliveryFee,
    p_user_id: user?.id || null,
    p_items: items as any,
  });

  if (rpcError || !rpcData) {
    console.error("Atomic checkout placement error:", rpcError);
    return { success: false, message: "Failed to place checkout. Please try again." };
  }

  const result = rpcData as { success: boolean; message?: string; checkout_id?: string; pickup_code?: string };
  if (!result.success || !result.checkout_id) {
    return { success: false, message: result.message || "Failed to place checkout. Please try again." };
  }

  return {
    success: true,
    checkoutId: result.checkout_id,
    pickupCode: result.pickup_code || pickupCode,
  };
}

/**
 * Fetch marketplace delivery settings for customer checkout pricing and radius calculation
 */
export async function getMarketplaceSettings() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("marketplace_settings")
    .select("*")
    .eq("id", "global")
    .single();

  if (error || !data) {
    return {
      delivery_enabled: true,
      delivery_fee: 2.5,
      free_delivery_threshold: 25.0,
      max_delivery_radius_miles: 3.0,
    };
  }

  return {
    delivery_enabled: data.delivery_enabled ?? true,
    delivery_fee: data.delivery_fee != null ? Number(data.delivery_fee) : 2.5,
    free_delivery_threshold: data.free_delivery_threshold != null ? Number(data.free_delivery_threshold) : 25.0,
    max_delivery_radius_miles: data.max_delivery_radius_miles != null ? Number(data.max_delivery_radius_miles) : 3.0,
  };
}

/**
 * Fetch latest status of child store orders and parent checkout details for customer live tracking pass
 */
export async function getCheckoutStatus(checkoutId: string) {
  if (!checkoutId) return { success: false, storeOrders: [], checkout: null };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_customer_checkout_pass", {
    p_checkout_id: checkoutId,
  });

  if (error || !data) {
    return { success: false, storeOrders: [], checkout: null };
  }

  const result = data as any;
  if (!result || !result.checkout) {
    return { success: false, storeOrders: [], checkout: null };
  }

  return {
    success: true,
    storeOrders: result.store_orders || [],
    checkout: result.checkout,
  };
}

/**
 * Search customer orders by 4-character pickup code or phone number
 */
export async function lookupCustomerOrder(query: string) {
  const clean = query?.trim();
  if (!clean || clean.length < 3) {
    return { success: false, message: "Please enter at least 3 characters." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("search_customer_orders", {
    p_query: clean,
  });

  if (error || !data || (data as any[]).length === 0) {
    return { success: false, message: "No orders found. Please check your pickup code or phone number." };
  }

  return { success: true, orders: data as any[] };
}

/**
 * Time-gated customer cancellation: cancels all pending/accepted child orders atomically
 */
export async function cancelCustomerCheckoutAction(checkoutId: string, reason?: string) {
  if (!checkoutId) return { success: false, message: "Invalid checkout ID." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("cancel_customer_checkout", {
    p_checkout_id: checkoutId,
    p_reason: reason || "Cancelled by customer",
  });

  if (error) {
    return { success: false, message: error.message };
  }

  const result = data as any;
  return {
    success: !!result?.success,
    message: result?.message,
  };
}

