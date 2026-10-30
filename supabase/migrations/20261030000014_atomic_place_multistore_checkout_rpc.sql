-- ==============================================================================
-- Migration: 20261030000014_atomic_place_multistore_checkout_rpc.sql
-- Description:
--   Creates atomic place_multistore_checkout SECURITY DEFINER RPC.
--   Enables guest and authenticated customers to atomically create a parent
--   checkout and split store orders + order items in a single ACID transaction,
--   eliminating multi-hop client roundtrips and RLS RETURNING violations on anon.
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.place_multistore_checkout(
    p_customer_name TEXT,
    p_customer_phone TEXT,
    p_pickup_time TEXT,
    p_pickup_code TEXT,
    p_order_type TEXT DEFAULT 'pickup',
    p_delivery_address TEXT DEFAULT NULL,
    p_delivery_postcode TEXT DEFAULT NULL,
    p_delivery_fee NUMERIC DEFAULT 0.00,
    p_user_id UUID DEFAULT NULL,
    p_items JSONB DEFAULT '[]'::jsonb
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
DECLARE
    v_clean_name TEXT;
    v_clean_phone TEXT;
    v_clean_time TEXT;
    v_clean_code TEXT;
    v_clean_type TEXT;
    v_checkout_id UUID;
    v_grand_total NUMERIC(10, 2) := 0.00;
    v_delivery_fee NUMERIC(10, 2) := 0.00;
    v_item JSONB;
    v_store_id UUID;
    v_store_order_id UUID;
    v_store_subtotal NUMERIC(10, 2);
    v_item_price NUMERIC(10, 2);
    v_item_qty INTEGER;
    v_line_total NUMERIC(10, 2);
    v_distinct_stores UUID[];
BEGIN
    -- 1. Input sanitization & validation
    v_clean_name := trim(COALESCE(p_customer_name, ''));
    v_clean_phone := trim(COALESCE(p_customer_phone, ''));
    v_clean_time := trim(COALESCE(p_pickup_time, ''));
    v_clean_code := trim(COALESCE(p_pickup_code, ''));
    v_clean_type := lower(trim(COALESCE(p_order_type, 'pickup')));
    v_delivery_fee := COALESCE(p_delivery_fee, 0.00);

    IF v_clean_name = '' OR v_clean_phone = '' OR v_clean_time = '' THEN
        RETURN jsonb_build_object('success', false, 'message', 'Please provide your name, phone, and time preference.');
    END IF;

    IF v_clean_type NOT IN ('pickup', 'delivery') THEN
        RETURN jsonb_build_object('success', false, 'message', 'Invalid order type.');
    END IF;

    IF v_clean_type = 'delivery' AND (trim(COALESCE(p_delivery_address, '')) = '' OR trim(COALESCE(p_delivery_postcode, '')) = '') THEN
        RETURN jsonb_build_object('success', false, 'message', 'Please provide your full delivery address and UK postcode.');
    END IF;

    IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
        RETURN jsonb_build_object('success', false, 'message', 'Your shopping cart is empty.');
    END IF;

    -- Generate 4-digit pickup code if not provided
    IF v_clean_code = '' THEN
        v_clean_code := (floor(1000 + random() * 9000))::TEXT;
    END IF;

    -- 2. Calculate grand total
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_item_price := COALESCE((v_item->>'price')::NUMERIC, 0.00);
        v_item_qty := COALESCE((v_item->>'quantity')::INTEGER, 1);
        v_grand_total := v_grand_total + (v_item_price * v_item_qty);
    END LOOP;

    v_grand_total := v_grand_total + v_delivery_fee;

    -- 3. Insert parent checkout
    INSERT INTO public.checkouts (
        pickup_code,
        customer_name,
        customer_phone,
        pickup_time,
        grand_total,
        order_type,
        delivery_address,
        delivery_postcode,
        delivery_fee,
        user_id
    ) VALUES (
        v_clean_code,
        v_clean_name,
        v_clean_phone,
        v_clean_time,
        v_grand_total,
        v_clean_type,
        CASE WHEN v_clean_type = 'delivery' THEN trim(p_delivery_address) ELSE NULL END,
        CASE WHEN v_clean_type = 'delivery' THEN upper(trim(p_delivery_postcode)) ELSE NULL END,
        v_delivery_fee,
        p_user_id
    )
    RETURNING id INTO v_checkout_id;

    -- 4. Get list of distinct store IDs from items
    SELECT array_agg(DISTINCT (item->>'storeId')::UUID)
    INTO v_distinct_stores
    FROM jsonb_array_elements(p_items) AS item;

    -- 5. Create split store order per distinct store
    FOREACH v_store_id IN ARRAY v_distinct_stores
    LOOP
        -- Calculate store subtotal
        SELECT COALESCE(SUM(((item->>'price')::NUMERIC) * ((item->>'quantity')::INTEGER)), 0.00)
        INTO v_store_subtotal
        FROM jsonb_array_elements(p_items) AS item
        WHERE (item->>'storeId')::UUID = v_store_id;

        -- Create child store order
        INSERT INTO public.store_orders (
            checkout_id,
            store_id,
            status,
            subtotal
        ) VALUES (
            v_checkout_id,
            v_store_id,
            'pending',
            v_store_subtotal
        )
        RETURNING id INTO v_store_order_id;

        -- Insert order items for this store
        FOR v_item IN 
            SELECT * FROM jsonb_array_elements(p_items) 
            WHERE (value->>'storeId')::UUID = v_store_id
        LOOP
            v_item_price := (v_item->>'price')::NUMERIC;
            v_item_qty := (v_item->>'quantity')::INTEGER;
            v_line_total := ROUND((v_item_price * v_item_qty)::NUMERIC, 2);

            INSERT INTO public.order_items (
                store_order_id,
                master_product_id,
                product_name,
                product_brand,
                pack_size,
                unit_price,
                quantity,
                line_total
            ) VALUES (
                v_store_order_id,
                (v_item->>'masterProductId')::UUID,
                v_item->>'name',
                v_item->>'brand',
                v_item->>'packSize',
                v_item_price,
                v_item_qty,
                v_line_total
            );
        END LOOP;
    END LOOP;

    RETURN jsonb_build_object(
        'success', true,
        'checkout_id', v_checkout_id,
        'pickup_code', v_clean_code
    );
END;
$$;

GRANT EXECUTE ON FUNCTION public.place_multistore_checkout(
    TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, NUMERIC, UUID, JSONB
) TO anon, authenticated;
