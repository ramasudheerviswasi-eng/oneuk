-- 20261029000012_add_cancel_order_rpc.sql
-- Function to allow customer to cancel their checkout atomically while in pending/accepted state
CREATE OR REPLACE FUNCTION public.cancel_customer_checkout(
  p_checkout_id uuid,
  p_reason text DEFAULT 'Cancelled by customer'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_non_cancellable_count integer;
  v_cancellable_count integer;
BEGIN
  -- 1. Check if checkout exists
  IF NOT EXISTS (SELECT 1 FROM public.checkouts WHERE id = p_checkout_id) THEN
    RETURN jsonb_build_object('success', false, 'message', 'Checkout not found.');
  END IF;

  -- 2. Check if any child order is already ready, out_for_delivery, or completed
  SELECT COUNT(*)
  INTO v_non_cancellable_count
  FROM public.store_orders
  WHERE checkout_id = p_checkout_id
    AND status IN ('ready', 'out_for_delivery', 'completed');

  IF v_non_cancellable_count > 0 THEN
    RETURN jsonb_build_object(
      'success', false,
      'message', 'Cannot cancel order because items are already prepared or dispatched. Please call the store directly.'
    );
  END IF;

  -- 3. Check if there are active pending or accepted orders
  SELECT COUNT(*)
  INTO v_cancellable_count
  FROM public.store_orders
  WHERE checkout_id = p_checkout_id
    AND status IN ('pending', 'accepted');

  IF v_cancellable_count = 0 THEN
    RETURN jsonb_build_object(
      'success', false,
      'message', 'No active pending orders to cancel.'
    );
  END IF;

  -- 4. Atomically set status to rejected with reason
  UPDATE public.store_orders
  SET status = 'rejected',
      rejection_reason = COALESCE(NULLIF(TRIM(p_reason), ''), 'Cancelled by customer'),
      updated_at = NOW()
  WHERE checkout_id = p_checkout_id
    AND status IN ('pending', 'accepted');

  RETURN jsonb_build_object('success', true);
END;
$$;

GRANT EXECUTE ON FUNCTION public.cancel_customer_checkout(uuid, text) TO anon, authenticated;
