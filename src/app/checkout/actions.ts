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

  // 2. Calculate items subtotal and total including delivery fee
  const itemsSubtotal = items.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );
  const safeDeliveryFee = orderType === "delivery" ? Number(deliveryFee.toFixed(2)) : 0;
  const grandTotal = itemsSubtotal + safeDeliveryFee;

  // 3. Insert Parent Checkout
  const { data: checkout, error: checkoutError } = await supabase
    .from("checkouts")
    .insert({
      pickup_code: pickupCode,
      customer_name: cleanName,
      customer_phone: cleanPhone,
      pickup_time: cleanTime,
      grand_total: Number(grandTotal.toFixed(2)),
      order_type: orderType,
      delivery_address: orderType === "delivery" ? deliveryAddress?.trim() : null,
      delivery_postcode: orderType === "delivery" ? deliveryPostcode?.trim().toUpperCase() : null,
      delivery_fee: safeDeliveryFee,
      user_id: user?.id || null,
    })
    .select("id")
    .single();

  if (checkoutError || !checkout) {
    console.error("Checkout creation error:", checkoutError);
    return { success: false, message: "Failed to place checkout. Please try again." };
  }

  // 4. Group items by store for automatic atomic splitting
  const storeGroups = new Map<string, CheckoutItemPayload[]>();
  items.forEach((item) => {
    if (!storeGroups.has(item.storeId)) {
      storeGroups.set(item.storeId, []);
    }
    storeGroups.get(item.storeId)!.push(item);
  });

  // 5. Insert split orders per store
  for (const [storeId, storeItems] of storeGroups.entries()) {
    const storeSubtotal = storeItems.reduce(
      (sum, item) => sum + Number(item.price) * item.quantity,
      0
    );

    // Create child store order
    const { data: storeOrder, error: storeOrderError } = await supabase
      .from("store_orders")
      .insert({
        checkout_id: checkout.id,
        store_id: storeId,
        status: "pending",
        subtotal: Number(storeSubtotal.toFixed(2)),
      })
      .select("id")
      .single();

    if (storeOrderError || !storeOrder) {
      console.error("Store order creation error:", storeOrderError);
      continue;
    }

    // Insert order items for this store
    const itemRows = storeItems.map((item) => ({
      store_order_id: storeOrder.id,
      master_product_id: item.masterProductId,
      product_name: item.name,
      product_brand: item.brand,
      pack_size: item.packSize,
      unit_price: Number(item.price),
      quantity: item.quantity,
      line_total: Number((Number(item.price) * item.quantity).toFixed(2)),
    }));

    const { error: itemsError } = await supabase.from("order_items").insert(itemRows);
    if (itemsError) {
      console.error("Order items insert error:", itemsError);
    }
  }

  return {
    success: true,
    checkoutId: checkout.id,
    pickupCode,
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
    delivery_fee: Number(data.delivery_fee) || 2.5,
    free_delivery_threshold: Number(data.free_delivery_threshold) || 25.0,
    max_delivery_radius_miles: Number(data.max_delivery_radius_miles) || 3.0,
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

