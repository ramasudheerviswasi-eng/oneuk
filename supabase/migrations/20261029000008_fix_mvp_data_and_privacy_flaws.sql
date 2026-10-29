-- ==============================================================================
-- Migration: 20261029000008_fix_mvp_data_and_privacy_flaws.sql
-- Description:
--   1. Admin settings: Add INSERT policy for marketplace_settings to support upserts.
--   2. Store Manager contact: Update register_store_owner_account to populate profiles.phone.
--   3. Backfill profiles.phone for existing stores.
--   4. Checkouts domain constraint: enforce order_type IN ('pickup', 'delivery').
--   5. Privacy & Security: Add get_customer_checkout_pass & search_customer_orders
--      SECURITY DEFINER RPCs to allow safe order retrieval without leaking entire tables.
-- ==============================================================================

-- 1. Admin marketplace_settings INSERT policy
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'marketplace_settings' 
        AND policyname = 'Admins can insert marketplace settings'
    ) THEN
        CREATE POLICY "Admins can insert marketplace settings"
            ON marketplace_settings FOR INSERT
            TO authenticated
            WITH CHECK (
                EXISTS (
                    SELECT 1 FROM profiles
                    WHERE profiles.id = auth.uid()
                    AND profiles.role = 'admin'
                )
            );
    END IF;
END $$;

-- 2. Backfill store owner phone to profiles
UPDATE public.profiles p 
SET phone = s.phone 
FROM public.stores s 
WHERE s.owner_id = p.id AND (p.phone IS NULL OR p.phone = '');

-- 3. Add checkouts order_type check constraint
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_checkouts_order_type'
    ) THEN
        ALTER TABLE checkouts 
            ADD CONSTRAINT chk_checkouts_order_type 
            CHECK (order_type IN ('pickup', 'delivery'));
    END IF;
END $$;

-- 4. Update register_store_owner_account to record phone on manager profile
CREATE OR REPLACE FUNCTION public.register_store_owner_account(
    p_email TEXT,
    p_password TEXT,
    p_full_name TEXT,
    p_store_name TEXT,
    p_address_line1 TEXT,
    p_city TEXT,
    p_postcode TEXT,
    p_lat DOUBLE PRECISION,
    p_lng DOUBLE PRECISION,
    p_phone TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
DECLARE
    v_user_id UUID;
    v_store_id UUID;
BEGIN
    -- Check if user already exists
    IF EXISTS (SELECT 1 FROM auth.users WHERE email = lower(trim(p_email))) THEN
        RETURN jsonb_build_object('success', false, 'message', 'An account with this email already exists.');
    END IF;

    -- Generate user ID
    v_user_id := gen_random_uuid();

    -- Create confirmed auth user directly compatible with GoTrue scanner
    INSERT INTO auth.users (
        id,
        instance_id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        confirmation_token,
        recovery_token,
        email_change_token_new,
        email_change,
        phone_change,
        phone_change_token,
        email_change_token_current,
        reauthentication_token,
        is_sso_user,
        is_anonymous,
        raw_app_meta_data,
        raw_user_meta_data,
        created_at,
        updated_at
    ) VALUES (
        v_user_id,
        '00000000-0000-0000-0000-000000000000',
        'authenticated',
        'authenticated',
        lower(trim(p_email)),
        crypt(p_password, gen_salt('bf')),
        now(),
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        false,
        false,
        '{"provider":"email","providers":["email"]}'::jsonb,
        jsonb_build_object('full_name', p_full_name, 'role', 'store_owner', 'phone', p_phone),
        now(),
        now()
    );

    -- Ensure manager profile phone is populated
    UPDATE public.profiles
    SET phone = p_phone, full_name = p_full_name, role = 'store_owner'
    WHERE id = v_user_id;

    -- Create physical store record
    INSERT INTO public.stores (
        owner_id,
        name,
        address_line1,
        city,
        postcode,
        lat,
        lng,
        phone,
        status
    ) VALUES (
        v_user_id,
        p_store_name,
        p_address_line1,
        p_city,
        p_postcode,
        p_lat,
        p_lng,
        p_phone,
        'approved'
    ) RETURNING id INTO v_store_id;

    RETURN jsonb_build_object(
        'success', true,
        'user_id', v_user_id,
        'store_id', v_store_id
    );
EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object('success', false, 'message', SQLERRM);
END;
$$;

-- 5. Secure Customer Order Pass RPC (Fetches order details by UUID without public table dump)
CREATE OR REPLACE FUNCTION public.get_customer_checkout_pass(p_checkout_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
DECLARE
    v_result JSONB;
BEGIN
    SELECT jsonb_build_object(
        'checkout', jsonb_build_object(
            'id', c.id,
            'pickup_code', c.pickup_code,
            'customer_name', c.customer_name,
            'customer_phone', c.customer_phone,
            'pickup_time', c.pickup_time,
            'grand_total', c.grand_total,
            'order_type', c.order_type,
            'delivery_address', c.delivery_address,
            'delivery_postcode', c.delivery_postcode,
            'delivery_fee', c.delivery_fee,
            'created_at', c.created_at,
            'user_id', c.user_id
        ),
        'store_orders', COALESCE(
            (
                SELECT jsonb_agg(
                    jsonb_build_object(
                        'id', so.id,
                        'status', so.status,
                        'subtotal', so.subtotal,
                        'rejection_reason', so.rejection_reason,
                        'stores', jsonb_build_object(
                            'id', s.id,
                            'name', s.name,
                            'address_line1', s.address_line1,
                            'city', s.city,
                            'postcode', s.postcode,
                            'phone', s.phone,
                            'logo_url', s.logo_url
                        ),
                        'order_items', COALESCE(
                            (
                                SELECT jsonb_agg(
                                    jsonb_build_object(
                                        'id', oi.id,
                                        'product_name', oi.product_name,
                                        'product_brand', oi.product_brand,
                                        'pack_size', oi.pack_size,
                                        'unit_price', oi.unit_price,
                                        'quantity', oi.quantity,
                                        'line_total', oi.line_total
                                    )
                                )
                                FROM order_items oi
                                WHERE oi.store_order_id = so.id
                            ),
                            '[]'::jsonb
                        )
                    )
                )
                FROM store_orders so
                JOIN stores s ON s.id = so.store_id
                WHERE so.checkout_id = c.id
            ),
            '[]'::jsonb
        )
    )
    INTO v_result
    FROM checkouts c
    WHERE c.id = p_checkout_id;

    RETURN v_result;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_customer_checkout_pass(UUID) TO anon, authenticated;

-- 6. Secure Customer Order Lookup RPC (Lookup by pickup code or phone number)
CREATE OR REPLACE FUNCTION public.search_customer_orders(p_query TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
DECLARE
    v_clean TEXT;
    v_result JSONB;
BEGIN
    v_clean := trim(p_query);
    IF length(v_clean) < 3 THEN
        RETURN '[]'::jsonb;
    END IF;

    SELECT COALESCE(
        jsonb_agg(
            jsonb_build_object(
                'id', c.id,
                'pickup_code', c.pickup_code,
                'customer_name', c.customer_name,
                'customer_phone', c.customer_phone,
                'order_type', c.order_type,
                'grand_total', c.grand_total,
                'created_at', c.created_at,
                'store_orders', COALESCE(
                    (
                        SELECT jsonb_agg(
                            jsonb_build_object(
                                'id', so.id,
                                'status', so.status,
                                'subtotal', so.subtotal,
                                'stores', jsonb_build_object('name', s.name)
                            )
                        )
                        FROM store_orders so
                        JOIN stores s ON s.id = so.store_id
                        WHERE so.checkout_id = c.id
                    ),
                    '[]'::jsonb
                )
            )
            ORDER BY c.created_at DESC
        ),
        '[]'::jsonb
    )
    INTO v_result
    FROM (
        SELECT * FROM checkouts
        WHERE pickup_code ILIKE ('%' || v_clean || '%')
           OR customer_phone ILIKE ('%' || v_clean || '%')
        ORDER BY created_at DESC
        LIMIT 5
    ) c;

    RETURN v_result;
END;
$$;

GRANT EXECUTE ON FUNCTION public.search_customer_orders(TEXT) TO anon, authenticated;

-- 7. Secure checkouts RLS: Allow authenticated users to view their own checkouts
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'checkouts' 
        AND policyname = 'Authenticated users can view own checkouts'
    ) THEN
        CREATE POLICY "Authenticated users can view own checkouts"
            ON checkouts FOR SELECT
            TO authenticated
            USING (auth.uid() = user_id);
    END IF;
END $$;

-- 8. Allow store owners to view checkouts that contain their store orders
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'checkouts' 
        AND policyname = 'Store owners can view their store checkouts'
    ) THEN
        CREATE POLICY "Store owners can view their store checkouts"
            ON checkouts FOR SELECT
            TO authenticated
            USING (
                EXISTS (
                    SELECT 1 FROM store_orders
                    JOIN stores ON stores.id = store_orders.store_id
                    WHERE store_orders.checkout_id = checkouts.id
                      AND stores.owner_id = auth.uid()
                )
            );
    END IF;
END $$;
