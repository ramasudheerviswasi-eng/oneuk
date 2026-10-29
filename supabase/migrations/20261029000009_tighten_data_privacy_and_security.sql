-- ==============================================================================
-- Migration: 20261029000009_tighten_data_privacy_and_security.sql
-- Description:
--   1. Protect profiles PII: Restrict profiles SELECT to authenticated owners & admins.
--   2. Protect store_orders & order_items: Prevent public scraping of customer purchases.
--   3. Harden provision_admin_account: Enforce strict database-level email whitelist.
-- ==============================================================================

-- 1. Tighten profiles RLS to prevent public PII phone dump
ALTER POLICY "Public profiles are viewable by everyone" ON public.profiles 
TO authenticated 
USING (
    auth.uid() = id 
    OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

-- 2. Tighten store_orders RLS so only store owners, admins, or order owners can view
ALTER POLICY "Anyone can view store orders" ON public.store_orders 
TO authenticated 
USING (
    EXISTS (SELECT 1 FROM stores WHERE stores.id = store_orders.store_id AND stores.owner_id = auth.uid())
    OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
    OR EXISTS (SELECT 1 FROM checkouts WHERE checkouts.id = store_orders.checkout_id AND checkouts.user_id = auth.uid())
);

-- 3. Tighten order_items RLS so only store owners, admins, or order owners can view
ALTER POLICY "Order items viewable by associated store" ON public.order_items 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM store_orders 
        JOIN stores ON stores.id = store_orders.store_id 
        WHERE store_orders.id = order_items.store_order_id 
          AND stores.owner_id = auth.uid()
    )
    OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
    OR EXISTS (
        SELECT 1 FROM store_orders 
        JOIN checkouts ON checkouts.id = store_orders.checkout_id 
        WHERE store_orders.id = order_items.store_order_id 
          AND checkouts.user_id = auth.uid()
    )
);

-- 4. Harden provision_admin_account RPC with strict SQL whitelist check
CREATE OR REPLACE FUNCTION public.provision_admin_account(
    p_email TEXT,
    p_password TEXT,
    p_full_name TEXT DEFAULT 'Admin'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
DECLARE
    v_user_id UUID;
    v_clean_email TEXT;
BEGIN
    v_clean_email := lower(trim(p_email));

    -- Strict Whitelist Gate: Only designated platform administrators can be provisioned
    IF v_clean_email NOT IN ('hemanth17r@gmail.com', 'admin@oneuk.co.uk') THEN
        RETURN jsonb_build_object(
            'success', false,
            'message', 'Access denied: Email is not authorized for administrator provisioning.'
        );
    END IF;

    -- Check if user already exists
    SELECT id INTO v_user_id FROM auth.users WHERE email = v_clean_email;

    IF v_user_id IS NOT NULL THEN
        -- User exists: elevate profile to admin role
        UPDATE public.profiles
        SET role = 'admin'
        WHERE id = v_user_id;

        RETURN jsonb_build_object(
            'success', true,
            'message', 'User already exists, elevated to admin.',
            'user_id', v_user_id,
            'is_new', false
        );
    END IF;

    -- Generate user ID for new admin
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
        v_clean_email,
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
        jsonb_build_object('full_name', p_full_name, 'role', 'admin'),
        now(),
        now()
    );

    -- Ensure profile role is set to admin
    UPDATE public.profiles
    SET role = 'admin'
    WHERE id = v_user_id;

    RETURN jsonb_build_object(
        'success', true,
        'message', 'Admin account provisioned successfully.',
        'user_id', v_user_id,
        'is_new', true
    );
END;
$$;
