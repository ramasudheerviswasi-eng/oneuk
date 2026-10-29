-- ============================================================================
-- Migration: 20261028000007_add_delivery_system.sql
-- Purpose: Add manual delivery system support, checkout delivery fields,
--          'out_for_delivery' order status, and marketplace delivery settings.
-- ============================================================================

-- 1. Add 'out_for_delivery' status to order_status enum
ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'out_for_delivery' AFTER 'ready';

-- 2. Add delivery fields to checkouts table
ALTER TABLE checkouts 
    ADD COLUMN IF NOT EXISTS order_type TEXT NOT NULL DEFAULT 'pickup',
    ADD COLUMN IF NOT EXISTS delivery_address TEXT,
    ADD COLUMN IF NOT EXISTS delivery_postcode TEXT,
    ADD COLUMN IF NOT EXISTS delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 0.00;

-- 3. Create Marketplace Settings table for Admin delivery controls
CREATE TABLE IF NOT EXISTS marketplace_settings (
    id TEXT PRIMARY KEY DEFAULT 'global',
    delivery_enabled BOOLEAN NOT NULL DEFAULT true,
    delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 2.50,
    free_delivery_threshold NUMERIC(10, 2) NOT NULL DEFAULT 25.00,
    max_delivery_radius_miles NUMERIC(10, 2) NOT NULL DEFAULT 3.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Seed default global settings row if missing
INSERT INTO marketplace_settings (id, delivery_enabled, delivery_fee, free_delivery_threshold, max_delivery_radius_miles)
VALUES ('global', true, 2.50, 25.00, 3.00)
ON CONFLICT (id) DO NOTHING;

-- 4. Enable Row Level Security (RLS) on marketplace_settings
ALTER TABLE marketplace_settings ENABLE ROW LEVEL SECURITY;

-- Allow public read access to settings for customer checkout pricing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'marketplace_settings' 
        AND policyname = 'Anyone can view marketplace settings'
    ) THEN
        CREATE POLICY "Anyone can view marketplace settings"
            ON marketplace_settings FOR SELECT
            USING (true);
    END IF;
END $$;

-- Allow admins to update delivery settings
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'marketplace_settings' 
        AND policyname = 'Admins can update marketplace settings'
    ) THEN
        CREATE POLICY "Admins can update marketplace settings"
            ON marketplace_settings FOR UPDATE
            TO authenticated
            USING (
                EXISTS (
                    SELECT 1 FROM profiles
                    WHERE profiles.id = auth.uid()
                    AND profiles.role = 'admin'
                )
            );
    END IF;
END $$;
