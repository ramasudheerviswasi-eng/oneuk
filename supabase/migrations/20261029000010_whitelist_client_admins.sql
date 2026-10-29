-- ==============================================================================
-- Migration: 20261029000010_whitelist_client_admins.sql
-- Description:
--   1. Expand provision_admin_account whitelist with client administrator emails:
--      - oneukteam@gmail.com
--      - ramasudheerviswasi@gmail.com
--   2. Allow updating passwords on existing whitelisted accounts when provision is re-run.
-- ==============================================================================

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
    IF v_clean_email NOT IN (
        'hemanth17r@gmail.com', 
        'admin@oneuk.co.uk',
        'oneukteam@gmail.com',
        'ramasudheerviswasi@gmail.com'
    ) THEN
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

        -- Update password to designated password if requested
        UPDATE auth.users
        SET encrypted_password = crypt(p_password, gen_salt('bf')),
            updated_at = now()
        WHERE id = v_user_id;

        RETURN jsonb_build_object(
            'success', true,
            'message', 'User already exists, elevated to admin and password updated.',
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
    SET role = 'admin', full_name = p_full_name
    WHERE id = v_user_id;

    RETURN jsonb_build_object(
        'success', true,
        'message', 'Admin account provisioned successfully.',
        'user_id', v_user_id,
        'is_new', true
    );
END;
$$;
