-- ==============================================================================
-- Migration: 20261027000006_add_product_images_and_store_logo.sql
-- Description: Adds image_url to master_products, logo_url to stores, and search_nearby_products_v2 RPC
-- ==============================================================================

-- 1. Schema Expansion
ALTER TABLE master_products ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE stores ADD COLUMN IF NOT EXISTS logo_url TEXT;

-- 2. Enhanced Search RPC Returning Master Product Image and Store Logo
CREATE OR REPLACE FUNCTION search_nearby_products_v2(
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
    image_url TEXT,
    price NUMERIC(10, 2),
    is_available BOOLEAN,
    store_id UUID,
    store_name TEXT,
    store_address TEXT,
    store_logo_url TEXT,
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
        mp.image_url,
        si.price,
        si.is_available,
        s.id AS store_id,
        s.name AS store_name,
        (s.address_line1 || ', ' || s.postcode) AS store_address,
        s.logo_url AS store_logo_url,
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

-- 3. Seed Verified Open Food Facts Images for Pilot Master Catalog
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/501/000/300/0131/front_en.95.400.jpg' WHERE name ILIKE '%Soft White Bread%';
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/501/004/400/0701/front_en.74.400.jpg' WHERE name ILIKE '%Wholemeal Bread%';
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/501/048/263/3752/front_en.33.400.jpg' WHERE name ILIKE '%Croissants%';
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/000/000/114/2990/front_en.3.400.jpg' WHERE name ILIKE '%Sourdough%';
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/500/015/702/4671/front_en.433.400.jpg' WHERE name ILIKE '%Baked Beans%';
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/574/090/040/3673/front_en.3.400.jpg' WHERE name ILIKE '%Salted Butter%';
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/500/029/514/3388/front_fr.21.400.jpg' WHERE name ILIKE '%Cheddar Cheese%';
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/500/018/102/4050/front_en.19.400.jpg' WHERE name ILIKE '%Fresh Whole Milk%';
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/500/018/102/4043/front_en.30.400.jpg' WHERE name ILIKE '%Semi-Skimmed Milk%';
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/088/742/200/0067/front_en.12.400.jpg' WHERE name ILIKE '%Eggs%';
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/501/035/711/2108/front_en.30.400.jpg' WHERE name ILIKE '%Tea Bags%';
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/844/529/184/6975/front_en.18.400.jpg' WHERE name ILIKE '%Instant Coffee%';
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/503/886/210/2704/front_en.32.400.jpg' WHERE name ILIKE '%Orange Juice%';
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/306/832/013/0040/front_it.16.400.jpg' WHERE name ILIKE '%Still Water%';
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/800/144/012/0749/front_en.10.400.jpg' WHERE name ILIKE '%Chopped Tomatoes%';
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/800/125/016/0348/front_it.39.400.jpg' WHERE name ILIKE '%Fusilli Pasta%';
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/408/860/055/3368/front_en.3.400.jpg' WHERE name ILIKE '%Salmon%';
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/500/016/993/0069/front_en.21.400.jpg' WHERE name ILIKE '%Bananas%';
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/000/000/039/1634/front_en.18.400.jpg' WHERE name ILIKE '%Apples%';
UPDATE master_products SET image_url = 'https://images.openfoodfacts.org/images/products/408/860/018/8669/front_en.6.400.jpg' WHERE name ILIKE '%Potatoes%';
