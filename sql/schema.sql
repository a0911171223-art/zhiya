-- ============================================
-- 知雅 ZHIYA 資料庫結構
-- ============================================

-- 1. 商品資料表
CREATE TABLE IF NOT EXISTS products (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price INTEGER NOT NULL,
    stock INTEGER DEFAULT 0,
    category VARCHAR(50),
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. 會員資料表
CREATE TABLE IF NOT EXISTS members (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. 訂單主檔
CREATE TABLE IF NOT EXISTS orders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    member_id UUID REFERENCES members(id),
    customer_name VARCHAR(50) NOT NULL,
    customer_email VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    shipping_address TEXT NOT NULL,
    total_amount INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. 訂單明細
CREATE TABLE IF NOT EXISTS order_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id),
    product_name VARCHAR(100) NOT NULL,
    color VARCHAR(20),
    variant VARCHAR(20),
    quantity INTEGER NOT NULL,
    price INTEGER NOT NULL
);

-- ============================================
-- 初始商品資料
-- ============================================
INSERT INTO products (name, price, stock, category) VALUES
('雲影棉麻系列', 2680, 50, '女裝'),
('水墨印花系列', 3280, 40, '男裝'),
('竹節紋立領外套', 4580, 30, '外套');

-- ============================================
-- RLS 安全規則（允許匿名寫入訂單）
-- ============================================
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;

-- 允許匿名用戶建立訂單
CREATE POLICY "Allow anonymous insert orders" ON orders
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow anonymous insert order_items" ON order_items
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow anonymous insert members" ON members
    FOR INSERT WITH CHECK (true);

-- 允許讀取商品（所有人可讀）
CREATE POLICY "Allow public read products" ON products
    FOR SELECT USING (true);
