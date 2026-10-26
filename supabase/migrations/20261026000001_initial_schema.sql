-- ==============================================================================
-- Migration: 20261026000001_initial_schema.sql
-- Description: OneUK Hyperlocal Marketplace Core Schema & Geo-Math RPCs
-- ==============================================================================

-- 1. Custom Types & Extensions
CREATE TYPE user_role AS ENUM ('customer', 'store_owner', 'admin');
CREATE TYPE store_status AS ENUM ('pending', 'approved', 'suspended');
CREATE TYPE order_status AS ENUM ('pending', 'accepted', 'ready', 'completed', 'rejected');

-- 2. Profiles Table (extends auth.users)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role user_role NOT NULL DEFAULT 'customer',
    full_name TEXT,
    phone TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Trigger to create profile automatically on auth user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, role)
    VALUES (
        new.id,
        COALESCE(new.raw_user_meta_data->>'full_name', ''),
        COALESCE((new.raw_user_meta_data->>'role')::user_role, 'customer'::user_role)
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. Stores Table
CREATE TABLE stores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    description TEXT,
    address_line1 TEXT NOT NULL,
    city TEXT NOT NULL,
    postcode TEXT NOT NULL,
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    phone TEXT NOT NULL,
    status store_status NOT NULL DEFAULT 'approved',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_stores_lat_lng ON stores(lat, lng);
CREATE INDEX idx_stores_owner_id ON stores(owner_id);

-- 4. Master Products Catalog (Single canonical SKU representation)
CREATE TABLE master_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    brand TEXT NOT NULL DEFAULT 'Standard',
    category TEXT NOT NULL,
    pack_size TEXT NOT NULL,
    category_icon TEXT NOT NULL DEFAULT 'package',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_master_product UNIQUE (name, brand, pack_size)
);

CREATE INDEX idx_master_products_name ON master_products(name);
CREATE INDEX idx_master_products_category ON master_products(category);

-- 5. Store Inventory (Store-specific pricing and availability)
CREATE TABLE store_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    master_product_id UUID NOT NULL REFERENCES master_products(id) ON DELETE CASCADE,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    is_available BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_store_product UNIQUE (store_id, master_product_id)
);

CREATE INDEX idx_store_inventory_store_id ON store_inventory(store_id);
CREATE INDEX idx_store_inventory_product_id ON store_inventory(master_product_id);
CREATE INDEX idx_store_inventory_price ON store_inventory(price);

-- 6. Checkouts (The Customer's Parent Booking)
CREATE TABLE checkouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pickup_code VARCHAR(4) NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    pickup_time TEXT NOT NULL,
    grand_total NUMERIC(10, 2) NOT NULL CHECK (grand_total >= 0),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_checkouts_pickup_code ON checkouts(pickup_code);

-- 7. Store Orders (Isolated Child Order per Store)
CREATE TABLE store_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    checkout_id UUID NOT NULL REFERENCES checkouts(id) ON DELETE CASCADE,
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    status order_status NOT NULL DEFAULT 'pending',
    subtotal NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0),
    rejection_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_store_orders_store_id ON store_orders(store_id);
CREATE INDEX idx_store_orders_checkout_id ON store_orders(checkout_id);
CREATE INDEX idx_store_orders_status ON store_orders(status);

-- 8. Order Items
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_order_id UUID NOT NULL REFERENCES store_orders(id) ON DELETE CASCADE,
    master_product_id UUID NOT NULL REFERENCES master_products(id) ON DELETE RESTRICT,
    product_name TEXT NOT NULL,
    product_brand TEXT,
    pack_size TEXT NOT NULL,
    unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    line_total NUMERIC(10, 2) NOT NULL CHECK (line_total >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_order_items_order_id ON order_items(store_order_id);

-- ==============================================================================
-- 9. Geo-Distance Haversine Calculation Functions (SQL RPCs)
-- ==============================================================================

-- Stored Function: Get stores within radius sorted nearest first
CREATE OR REPLACE FUNCTION get_nearby_stores(
    user_lat DOUBLE PRECISION,
    user_lng DOUBLE PRECISION,
    radius_miles DOUBLE PRECISION DEFAULT 5.0
)
RETURNS TABLE (
    id UUID,
    name TEXT,
    description TEXT,
    address_line1 TEXT,
    city TEXT,
    postcode TEXT,
    lat DOUBLE PRECISION,
    lng DOUBLE PRECISION,
    phone TEXT,
    status store_status,
    distance_miles DOUBLE PRECISION
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        s.id,
        s.name,
        s.description,
        s.address_line1,
        s.city,
        s.postcode,
        s.lat,
        s.lng,
        s.phone,
        s.status,
        ROUND((
            3959.0 * acos(
                LEAST(1.0, GREATEST(-1.0,
                    cos(radians(user_lat)) * cos(radians(s.lat)) * 
                    cos(radians(s.lng) - radians(user_lng)) + 
                    sin(radians(user_lat)) * sin(radians(s.lat))
                ))
            )
        )::NUMERIC, 2)::DOUBLE PRECISION AS distance_miles
    FROM stores s
    WHERE s.status = 'approved'
      AND (
          3959.0 * acos(
              LEAST(1.0, GREATEST(-1.0,
                  cos(radians(user_lat)) * cos(radians(s.lat)) * 
                  cos(radians(s.lng) - radians(user_lng)) + 
                  sin(radians(user_lat)) * sin(radians(s.lat))
              ))
          )
      ) <= radius_miles
    ORDER BY distance_miles ASC;
END;
$$ LANGUAGE plpgsql STABLE;

-- Stored Function: Search products from nearby stores ranked lowest price first
CREATE OR REPLACE FUNCTION search_nearby_products(
    user_lat DOUBLE PRECISION,
    user_lng DOUBLE PRECISION,
    radius_miles DOUBLE PRECISION DEFAULT 5.0,
    search_term TEXT DEFAULT ''
)
RETURNS TABLE (
    inventory_id UUID,
    master_product_id UUID,
    product_name TEXT,
    product_brand TEXT,
    category TEXT,
    pack_size TEXT,
    category_icon TEXT,
    price NUMERIC(10, 2),
    is_available BOOLEAN,
    store_id UUID,
    store_name TEXT,
    store_address TEXT,
    distance_miles DOUBLE PRECISION
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        si.id AS inventory_id,
        mp.id AS master_product_id,
        mp.name AS product_name,
        mp.brand AS product_brand,
        mp.category,
        mp.pack_size,
        mp.category_icon,
        si.price,
        si.is_available,
        s.id AS store_id,
        s.name AS store_name,
        (s.address_line1 || ', ' || s.postcode) AS store_address,
        ROUND((
            3959.0 * acos(
                LEAST(1.0, GREATEST(-1.0,
                    cos(radians(user_lat)) * cos(radians(s.lat)) * 
                    cos(radians(s.lng) - radians(user_lng)) + 
                    sin(radians(user_lat)) * sin(radians(s.lat))
                ))
            )
        )::NUMERIC, 2)::DOUBLE PRECISION AS distance_miles
    FROM store_inventory si
    JOIN master_products mp ON mp.id = si.master_product_id
    JOIN stores s ON s.id = si.store_id
    WHERE s.status = 'approved'
      AND si.is_available = true
      AND (
          search_term = '' 
          OR mp.name ILIKE ('%' || search_term || '%')
          OR mp.brand ILIKE ('%' || search_term || '%')
          OR mp.category ILIKE ('%' || search_term || '%')
      )
      AND (
          3959.0 * acos(
              LEAST(1.0, GREATEST(-1.0,
                  cos(radians(user_lat)) * cos(radians(s.lat)) * 
                  cos(radians(s.lng) - radians(user_lng)) + 
                  sin(radians(user_lat)) * sin(radians(s.lat))
              ))
          )
      ) <= radius_miles
    ORDER BY si.price ASC, distance_miles ASC;
END;
$$ LANGUAGE plpgsql STABLE;

-- ==============================================================================
-- 10. Row Level Security (RLS) Policies
-- ==============================================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE master_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Public profiles are viewable by everyone" 
    ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile" 
    ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" 
    ON profiles FOR UPDATE USING (auth.uid() = id);

-- Stores Policies
CREATE POLICY "Approved stores are viewable by everyone" 
    ON stores FOR SELECT USING (status = 'approved' OR auth.uid() = owner_id);

CREATE POLICY "Store owners can insert their store" 
    ON stores FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Store owners can update their own store" 
    ON stores FOR UPDATE USING (auth.uid() = owner_id);

-- Master Products Policies
CREATE POLICY "Master products are viewable by everyone" 
    ON master_products FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert master products" 
    ON master_products FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Store Inventory Policies
CREATE POLICY "Store inventory viewable by everyone" 
    ON store_inventory FOR SELECT USING (true);

CREATE POLICY "Store owners can manage their inventory" 
    ON store_inventory FOR ALL USING (
        EXISTS (
            SELECT 1 FROM stores 
            WHERE stores.id = store_inventory.store_id 
              AND stores.owner_id = auth.uid()
        )
    );

-- Checkouts Policies (Guest & Customer Ordering)
CREATE POLICY "Anyone can create checkouts" 
    ON checkouts FOR INSERT WITH CHECK (true);

CREATE POLICY "Customers can view their checkout" 
    ON checkouts FOR SELECT USING (true);

-- Store Orders Policies
CREATE POLICY "Anyone can create store orders at checkout" 
    ON store_orders FOR INSERT WITH CHECK (true);

CREATE POLICY "Store owners can view and update their own orders" 
    ON store_orders FOR ALL USING (
        EXISTS (
            SELECT 1 FROM stores 
            WHERE stores.id = store_orders.store_id 
              AND stores.owner_id = auth.uid()
        )
    );

-- Order Items Policies
CREATE POLICY "Anyone can create order items at checkout" 
    ON order_items FOR INSERT WITH CHECK (true);

CREATE POLICY "Order items viewable by associated store" 
    ON order_items FOR SELECT USING (true);

-- ==============================================================================
-- 11. Seed Data: UK Grocery Master Products Catalog
-- ==============================================================================

INSERT INTO master_products (name, brand, category, pack_size, category_icon) VALUES
('Fresh Whole Milk', 'Cravendale', 'Dairy & Eggs', '2 Litre', 'milk'),
('Semi-Skimmed Milk', 'Arla', 'Dairy & Eggs', '2 Litre', 'milk'),
('Free Range Medium Eggs', 'Happy Egg Co.', 'Dairy & Eggs', '6 Pack', 'egg'),
('Salted Butter', 'Lurpak', 'Dairy & Eggs', '250g', 'package'),
('Mature Cheddar Cheese', 'Cathedral City', 'Dairy & Eggs', '350g', 'package'),
('Soft White Bread', 'Hovis', 'Bakery', '800g', 'wheat'),
('Wholemeal Bread', 'Warburtons', 'Bakery', '800g', 'wheat'),
('All Butter Croissants', 'Bakery Fresh', 'Bakery', '4 Pack', 'croissant'),
('Bananas', 'Fairtrade', 'Fresh Produce', '5 Pack', 'banana'),
('Crisp Gala Apples', 'British Fresh', 'Fresh Produce', '6 Pack', 'apple'),
('Baking Potatoes', 'British Fresh', 'Fresh Produce', '4 Pack', 'carrot'),
('English Breakfast Tea Bags', 'Yorkshire Tea', 'Pantry', '80 Bags', 'coffee'),
('Instant Coffee Gold Blend', 'Nescafe', 'Pantry', '200g', 'coffee'),
('Baked Beans in Tomato Sauce', 'Heinz', 'Pantry', '415g', 'package'),
('Chopped Tomatoes', 'Cirio', 'Pantry', '400g', 'package'),
('Fusilli Pasta', 'De Cecco', 'Pantry', '500g', 'wheat'),
('Pure Orange Juice Smooth', 'Innocent', 'Beverages', '900ml', 'cup-soda'),
('Mineral Still Water', 'Evian', 'Beverages', '1.5 Litre', 'droplet')
ON CONFLICT (name, brand, pack_size) DO NOTHING;
