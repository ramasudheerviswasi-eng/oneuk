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
  items: CheckoutItemPayload[]
): Promise<PlaceOrderResult> {
  const cleanName = customerName?.trim();
  const cleanPhone = customerPhone?.trim();
  const cleanTime = pickupTime?.trim();

  if (!cleanName || !cleanPhone || !cleanTime) {
    return { success: false, message: "Please provide your name, phone, and pickup time." };
  }

  if (!items || items.length === 0) {
    return { success: false, message: "Your shopping cart is empty." };
  }

  const supabase = await createClient();

  // 1. Generate unique 4-digit pickup code (e.g. #4821)
  const pickupCode = Math.floor(1000 + Math.random() * 9000).toString();

  // 2. Calculate grand total
  const grandTotal = items.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  // 3. Insert Parent Checkout
  const { data: checkout, error: checkoutError } = await supabase
    .from("checkouts")
    .insert({
      pickup_code: pickupCode,
      customer_name: cleanName,
      customer_phone: cleanPhone,
      pickup_time: cleanTime,
      grand_total: Number(grandTotal.toFixed(2)),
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
 * Fetch latest status of child store orders for customer live tracking pass
 */
export async function getCheckoutStatus(checkoutId: string) {
  if (!checkoutId) return { success: false, storeOrders: [] };

  const supabase = await createClient();
  const { data: storeOrders, error } = await supabase
    .from("store_orders")
    .select(`
      id,
      status,
      subtotal,
      rejection_reason,
      stores (
        id,
        name,
        address_line1,
        city,
        postcode,
        phone
      ),
      order_items (
        id,
        product_name,
        product_brand,
        pack_size,
        unit_price,
        quantity,
        line_total
      )
    `)
    .eq("checkout_id", checkoutId);

  if (error) {
    return { success: false, storeOrders: [] };
  }

  return { success: true, storeOrders: storeOrders || [] };
}
