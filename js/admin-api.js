// Supabase 連接設定
const SUPABASE_URL = 'https://rhsylzlnwypltcjezsgg.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJoc3lsemxud3lwbHRjamV6c2dnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU2Mzk5MTgsImV4cCI6MjEwMTIxNTkxOH0.EawDVE3ShgF2a3wtzXfzD13oMdNUNhJ2hCSbnFbFlF8';

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 狀態對照表
const statusMap = {
    pending: '待處理',
    processing: '處理中',
    completed: '已完成',
    cancelled: '已取消'
};

const statusClass = {
    pending: 'status-pending',
    processing: 'status-processing',
    completed: 'status-completed',
    cancelled: 'status-cancelled'
};

// ============================================
// 載入資料
// ============================================
let currentOrderId = null;

// 載入訂單
async function loadOrders() {
    const { data, error } = await supabaseClient
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('載入訂單失敗:', error);
        return;
    }

    renderOrders(data);
    updateStats(data);
}

// 渲染訂單表格
function renderOrders(orders) {
    const tbody = document.getElementById('orders-table-body');

    if (orders.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">
                    <p>尚無訂單資料</p>
                </td>
            </tr>`;
        return;
    }

    tbody.innerHTML = orders.map(order => `
        <tr>
            <td><strong>${order.id.slice(0, 8)}...</strong></td>
            <td>${order.customer_name}</td>
            <td>${order.customer_phone}</td>
            <td>NT$${order.total_amount.toLocaleString()}</td>
            <td><span class="status-badge ${statusClass[order.status]}">${statusMap[order.status]}</span></td>
            <td>${new Date(order.created_at).toLocaleDateString('zh-TW')}</td>
            <td><button class="btn-action" onclick="viewOrder('${order.id}')">查看</button></td>
        </tr>
    `).join('');
}

// 更新統計
function updateStats(orders) {
    document.getElementById('stat-total').textContent = orders.length;
    document.getElementById('stat-pending').textContent = orders.filter(o => o.status === 'pending').length;
    document.getElementById('stat-processing').textContent = orders.filter(o => o.status === 'processing').length;
    document.getElementById('stat-completed').textContent = orders.filter(o => o.status === 'completed').length;
}

// 搜尋訂單
document.getElementById('order-search').addEventListener('input', async (e) => {
    const keyword = e.target.value.toLowerCase();
    const { data } = await supabaseClient
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

    const filtered = data.filter(order =>
        order.customer_name.toLowerCase().includes(keyword) ||
        order.customer_phone.includes(keyword) ||
        order.id.includes(keyword)
    );

    renderOrders(filtered);
});

// ============================================
// 查看訂單詳細
// ============================================
async function viewOrder(orderId) {
    currentOrderId = orderId;

    // 取得訂單資料
    const { data: order, error } = await supabaseClient
        .from('orders')
        .select('*')
        .eq('id', orderId)
        .single();

    if (error) {
        console.error('取得訂單失敗:', error);
        return;
    }

    // 取得訂單明細
    const { data: items } = await supabaseClient
        .from('order_items')
        .select('*')
        .eq('order_id', orderId);

    // 填入資料
    document.getElementById('detail-order-id').textContent = orderId;
    document.getElementById('detail-name').textContent = order.customer_name;
    document.getElementById('detail-phone').textContent = order.customer_phone;
    document.getElementById('detail-email').textContent = order.customer_email;
    document.getElementById('detail-address').textContent = order.shipping_address;
    document.getElementById('detail-note').textContent = order.note || '無';
    document.getElementById('detail-status').value = order.status;
    document.getElementById('detail-total').textContent = `NT$${order.total_amount.toLocaleString()}`;

    // 顯示訂單明細
    const itemsHtml = items.map(item => `
        <div class="order-item-row">
            <span>${item.product_name} (${item.color || ''} ${item.variant || ''})</span>
            <span>x${item.quantity} = NT$${(item.price * item.quantity).toLocaleString()}</span>
        </div>
    `).join('');
    document.getElementById('detail-items').innerHTML = itemsHtml;

    // 顯示彈窗
    document.getElementById('order-modal').classList.add('active');
}

// 關閉彈窗
document.getElementById('modal-close').addEventListener('click', () => {
    document.getElementById('order-modal').classList.remove('active');
});

document.getElementById('modal-cancel').addEventListener('click', () => {
    document.getElementById('order-modal').classList.remove('active');
});

// 儲存訂單狀態
document.getElementById('modal-save').addEventListener('click', async () => {
    const newStatus = document.getElementById('detail-status').value;

    const { error } = await supabaseClient
        .from('orders')
        .update({ status: newStatus })
        .eq('id', currentOrderId);

    if (error) {
        alert('更新失敗: ' + error.message);
        return;
    }

    alert('訂單狀態已更新');
    document.getElementById('order-modal').classList.remove('active');
    loadOrders();
});

// ============================================
// 載入會員
// ============================================
async function loadMembers() {
    const { data, error } = await supabaseClient
        .from('members')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('載入會員失敗:', error);
        return;
    }

    const tbody = document.getElementById('members-table-body');

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">尚無會員資料</td></tr>';
        return;
    }

    tbody.innerHTML = data.map(member => `
        <tr>
            <td>${member.name}</td>
            <td>${member.email}</td>
            <td>${member.phone || '-'}</td>
            <td>${member.address || '-'}</td>
            <td>${new Date(member.created_at).toLocaleDateString('zh-TW')}</td>
        </tr>
    `).join('');
}

// ============================================
// 載入商品
// ============================================
async function loadProducts() {
    const { data, error } = await supabaseClient
        .from('products')
        .select('*');

    if (error) {
        console.error('載入商品失敗:', error);
        return;
    }

    const tbody = document.getElementById('products-table-body');

    tbody.innerHTML = data.map(product => `
        <tr>
            <td>${product.name}</td>
            <td>NT$${product.price.toLocaleString()}</td>
            <td>${product.stock}</td>
            <td>${product.category || '-'}</td>
        </tr>
    `).join('');
}

// ============================================
// Tab 切換
// ============================================
document.querySelectorAll('.sidebar-nav a[data-tab]').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();

        // 移除所有 active
        document.querySelectorAll('.sidebar-nav a').forEach(a => a.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));

        // 設置 active
        link.classList.add('active');
        const tabId = 'tab-' + link.dataset.tab;
        document.getElementById(tabId).classList.add('active');

        // 載入對應資料
        if (link.dataset.tab === 'orders') loadOrders();
        if (link.dataset.tab === 'members') loadMembers();
        if (link.dataset.tab === 'products') loadProducts();
    });
});

// 點擊彈窗外部關閉
document.getElementById('order-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
        e.currentTarget.classList.remove('active');
    }
});

// 初始化載入
document.addEventListener('DOMContentLoaded', () => {
    loadOrders();
});
