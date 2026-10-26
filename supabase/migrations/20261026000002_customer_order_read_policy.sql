-- Allow customers to view store orders for their checkout confirmation receipt
CREATE POLICY "Anyone can view store orders" 
ON store_orders FOR SELECT USING (true);
