// Supabase 連接設定
const SUPABASE_URL = 'https://rhsylzlnwypltcjezsgg.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJoc3lsemxud3lwbHRjamV6c2dnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU2Mzk5MTgsImV4cCI6MjEwMTIxNTkxOH0.EawDVE3ShgF2a3wtzXfzD13oMdNUNhJ2hCSbnFbFlF8';

// Supabase Client 初始化
let supabaseClient = null;
try {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log('Supabase 連接成功');
} catch (error) {
    console.error('Supabase 連接失敗:', error);
}

// ============================================
// 訂單 API
// ============================================
const OrderAPI = {
    // 建立訂單（含明細）
    async createOrder(orderData, items) {
        if (!supabaseClient) {
            return { success: false, error: 'Supabase 未連接' };
        }

        try {
            console.log('開始建立訂單:', orderData);

            // 1. 建立訂單主檔
            const { data: order, error: orderError } = await supabaseClient
                .from('orders')
                .insert({
                    customer_name: orderData.name,
                    customer_email: orderData.email,
                    customer_phone: orderData.phone,
                    shipping_address: orderData.address,
                    total_amount: orderData.totalAmount,
                    note: orderData.note || '',
                    status: 'pending'
                })
                .select()
                .single();

            if (orderError) {
                console.error('訂單建立失敗:', orderError);
                throw orderError;
            }

            console.log('訂單建立成功:', order);

            // 2. 建立訂單明細
            const orderItems = items.map(item => ({
                order_id: order.id,
                product_name: item.name,
                color: item.color || '',
                variant: item.variant || '',
                quantity: item.qty,
                price: item.price
            }));

            console.log('建立訂單明細:', orderItems);

            const { error: itemsError } = await supabaseClient
                .from('order_items')
                .insert(orderItems);

            if (itemsError) {
                console.error('訂單明細建立失敗:', itemsError);
                throw itemsError;
            }

            console.log('訂單明細建立成功');
            return { success: true, orderId: order.id };
        } catch (error) {
            console.error('建立訂單失敗:', error);
            return { success: false, error: error.message };
        }
    },

    // 查詢訂單
    async getOrder(orderId) {
        const { data, error } = await supabase
            .from('orders')
            .select('*, order_items(*)')
            .eq('id', orderId)
            .single();

        if (error) throw error;
        return data;
    },

    // 查詢會員訂單歷史
    async getMemberOrders(email) {
        const { data, error } = await supabase
            .from('orders')
            .select('*, order_items(*)')
            .eq('customer_email', email)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    },

    // 更新訂單狀態
    async updateOrderStatus(orderId, status) {
        const { error } = await supabase
            .from('orders')
            .update({ status })
            .eq('id', orderId);

        if (error) throw error;
        return { success: true };
    }
};

// ============================================
// 商品 API
// ============================================
const ProductAPI = {
    // 取得所有商品
    async getAll() {
        const { data, error } = await supabase
            .from('products')
            .select('*');

        if (error) throw error;
        return data;
    },

    // 取得單一商品
    async getById(id) {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    }
};

// 匯出供全局使用
window.SupabaseAPI = {
    order: OrderAPI,
    product: ProductAPI
};
