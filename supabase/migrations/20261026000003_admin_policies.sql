-- Admin access policies for Marketplace Management
CREATE POLICY "Admins can view all stores"
ON stores FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE profiles.id = auth.uid() 
          AND profiles.role = 'admin'
    )
);

CREATE POLICY "Admins can update stores"
ON stores FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE profiles.id = auth.uid() 
          AND profiles.role = 'admin'
    )
);

CREATE POLICY "Admins can view all checkouts"
ON checkouts FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE profiles.id = auth.uid() 
          AND profiles.role = 'admin'
    )
);
