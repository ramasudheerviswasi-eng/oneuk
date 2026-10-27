-- ==============================================================================
-- Migration: 20261027000004_store_registration_rpc.sql
-- Description: Fix handle_new_user search_path and provide atomic store onboarding RPC
-- ==============================================================================

-- 1. Ensure pgcrypto extension is available for password hashing
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. Fix handle_new_user trigger function with explicit schema and search_path
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public, auth
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, role)
    VALUES (
        new.id,
        COALESCE(new.raw_user_meta_data->>'full_name', ''),
        COALESCE((new.raw_user_meta_data->>'role')::public.user_role, 'customer'::public.user_role)
    );
    RETURN NEW;
END;
$$;

-- 3. Atomic store onboarding RPC (bypasses email rate limit / unconfirmed session RLS issues)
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
        jsonb_build_object('full_name', p_full_name, 'role', 'store_owner'),
        now(),
        now()
    );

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
