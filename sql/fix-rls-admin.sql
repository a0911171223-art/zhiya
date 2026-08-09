-- ============================================
-- 修正 admin 後台讀取權限
-- 請在 Supabase SQL Editor 中執行此腳本
-- ============================================

-- 1. 允許讀取訂單（admin 後台需要）
CREATE POLICY "Allow public read orders" ON orders
    FOR SELECT USING (true);

-- 2. 允許讀取訂單明細（admin 後台需要）
CREATE POLICY "Allow public read order_items" ON order_items
    FOR SELECT USING (true);

-- 3. 允許讀取會員（admin 後台需要）
CREATE POLICY "Allow public read members" ON members
    FOR SELECT USING (true);

-- 4. 允許更新訂單狀態（admin 後台需要）
CREATE POLICY "Allow public update orders" ON orders
    FOR UPDATE USING (true);

-- 5. 允許刪除訂單（admin 後台需要）
CREATE POLICY "Allow public delete orders" ON orders
    FOR DELETE USING (true);

-- 6. 允許刪除訂單明細
CREATE POLICY "Allow public delete order_items" ON order_items
    FOR DELETE USING (true);

-- 7. 允許更新商品
CREATE POLICY "Allow public update products" ON products
    FOR UPDATE USING (true);

-- 8. 允許刪除商品
CREATE POLICY "Allow public delete products" ON products
    FOR DELETE USING (true);

-- 9. 允許新增商品
CREATE POLICY "Allow public insert products" ON products
    FOR INSERT WITH CHECK (true);
