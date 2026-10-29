-- ==============================================================================
-- Migration: 20261029000013_fix_rls_infinite_recursion.sql
-- Description: Fix infinite recursion in RLS policies for profiles, stores, 
--              checkouts, and store_orders using SECURITY DEFINER helper functions.
-- ==============================================================================

-- 1. Helper function: check if caller is admin (bypasses profiles RLS)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public, auth
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- 2. Helper function: check if caller is owner of store
CREATE OR REPLACE FUNCTION public.is_store_owner_for_store(p_store_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public, auth
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM public.stores s
    WHERE s.id = p_store_id 
      AND s.owner_id = auth.uid()
  );
$$;

-- 3. Helper function: check if caller owns a store associated with checkout
CREATE OR REPLACE FUNCTION public.is_store_owner_for_checkout(p_checkout_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public, auth
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM public.store_orders so
    JOIN public.stores s ON s.id = so.store_id
    WHERE so.checkout_id = p_checkout_id 
      AND s.owner_id = auth.uid()
  );
$$;

-- 4. Helper function: check if caller is customer of checkout
CREATE OR REPLACE FUNCTION public.is_customer_for_checkout(p_checkout_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public, auth
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM public.checkouts c
    WHERE c.id = p_checkout_id 
      AND c.user_id = auth.uid()
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.is_store_owner_for_store(UUID) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.is_store_owner_for_checkout(UUID) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.is_customer_for_checkout(UUID) TO authenticated, anon;

-- 5. Profiles policy
ALTER POLICY "Public profiles are viewable by everyone" ON public.profiles 
USING (
    auth.uid() = id 
    OR public.is_admin()
);

-- 6. Stores policies
ALTER POLICY "Admins can view all stores" ON public.stores USING (public.is_admin());
ALTER POLICY "Admins can update stores" ON public.stores USING (public.is_admin());

-- 7. Checkouts policies
ALTER POLICY "Admins can view all checkouts" ON public.checkouts USING (public.is_admin());
ALTER POLICY "Store owners can view their store checkouts" ON public.checkouts
USING (public.is_store_owner_for_checkout(id));

-- 8. Marketplace settings policies
ALTER POLICY "Admins can update marketplace settings" ON public.marketplace_settings USING (public.is_admin());
ALTER POLICY "Admins can insert marketplace settings" ON public.marketplace_settings WITH CHECK (public.is_admin());

-- 9. Store orders policies
ALTER POLICY "Anyone can view store orders" ON public.store_orders
USING (
    public.is_store_owner_for_store(store_id)
    OR public.is_admin()
    OR public.is_customer_for_checkout(checkout_id)
);

ALTER POLICY "Store owners can view and update their own orders" ON public.store_orders
USING (public.is_store_owner_for_store(store_id));

ALTER POLICY "Admins can update store orders" ON public.store_orders 
USING (public.is_admin()) 
WITH CHECK (public.is_admin());

-- 10. Order items policies
ALTER POLICY "Order items viewable by associated store" ON public.order_items
USING (
    public.is_admin()
    OR EXISTS (
        SELECT 1 FROM public.store_orders so
        WHERE so.id = order_items.store_order_id
          AND (
              public.is_store_owner_for_store(so.store_id)
              OR public.is_customer_for_checkout(so.checkout_id)
          )
    )
);

-- 11. Master products policies
ALTER POLICY "Admins can update master products" ON public.master_products 
USING (public.is_admin()) 
WITH CHECK (public.is_admin());

ALTER POLICY "Admins can delete master products" ON public.master_products 
USING (public.is_admin());
