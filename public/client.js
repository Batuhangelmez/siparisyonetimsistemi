const API_BASE = '/api';

// DOM Elements
const productsTable = document.querySelector('#products-table tbody');
const ordersTable = document.querySelector('#orders-table tbody');
const userSelect = document.getElementById('user-select');
const productSelect = document.getElementById('product-select');
const orderForm = document.getElementById('order-form');
const orderMessage = document.getElementById('order-message');
const totalProductsEl = document.getElementById('total-products');
const totalOrdersEl = document.getElementById('total-orders');
const totalUsersEl = document.getElementById('total-users');

const btnAddProduct = document.getElementById('btn-add-product');
const btnRefreshOrders = document.getElementById('btn-refresh-orders');

// Modal Elements
const productModal = document.getElementById('product-modal');
const closeModalBtn = document.querySelector('.close-modal');
const productForm = document.getElementById('product-form');

// Confirm Modal Elements
const confirmModal = document.getElementById('confirm-modal');
const confirmTitle = document.getElementById('confirm-title');
const confirmText = document.getElementById('confirm-text');
const btnConfirmYes = document.getElementById('btn-confirm-yes');
const btnConfirmNo = document.getElementById('btn-confirm-no');

let deleteAction = null; // Stores the function to execute on confirm

console.log('Client script: Modal version loaded');

// Format Currency
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount);
};

// Fetch Data safely
async function safeFetch(url) {
    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return await res.json();
    } catch (e) {
        console.error(`Fetch failed for ${url}:`, e);
        return [];
    }
}

// Fetch Data
async function loadData() {
    try {
        const [products, users, orders] = await Promise.all([
            safeFetch(`${API_BASE}/products`),
            safeFetch(`${API_BASE}/users`),
            safeFetch(`${API_BASE}/orders`)
        ]);

        renderProducts(products);
        renderOrders(orders);
        updateStats(products, users, orders);

        // Populate Selects
        populateSelects(users, products);

        return { products, users, orders };

    } catch (error) {
        console.error('Veri yüklenirken kritik hata:', error);
    }
}

function populateSelects(users, products) {
    if (!users || users.length === 0) {
        if (userSelect) userSelect.innerHTML = '<option value="">Kullanıcı bulunamadı</option>';
    } else {
        // Only update if placeholder exists or empty to prevent reset during selection
        if (userSelect && (userSelect.innerHTML.includes('Yükleniyor') || userSelect.innerHTML === '')) {
            userSelect.innerHTML = '<option value="">Kullanıcı Seçiniz...</option>' +
                users.map(u => `<option value="${u._id}">${u.name} (${u.role})</option>`).join('');
        }
    }

    if (!products || products.length === 0) {
        if (productSelect) productSelect.innerHTML = '<option value="">Ürün bulunamadı</option>';
    } else {
        if (productSelect && (productSelect.innerHTML.includes('Yükleniyor') || productSelect.innerHTML === '')) {
            productSelect.innerHTML = '<option value="">Ürün Seçiniz...</option>' +
                products.filter(p => p.stock > 0).map(p => `<option value="${p._id}">${p.name} - ${formatCurrency(p.price)} (Stok: ${p.stock})</option>`).join('');
        }
    }
}

// Render Functions
function renderProducts(products) {
    if (!products) products = [];
    if (!productsTable) return;
    productsTable.innerHTML = products.map(product => `
        <tr>
            <td>
                <strong>${product.name}</strong><br>
                <small style="color:#666">${product.description}</small>
            </td>
            <td>${formatCurrency(product.price)}</td>
            <td>${product.stock > 0 ? product.stock : '<span style="color:red">Tükendi</span>'}</td>
            <td>
                <button class="btn danger small" onclick="window.askDeleteProduct('${product._id}')">Sil</button>
            </td>
        </tr>
    `).join('');
}

function renderOrders(orders) {
    if (!orders) orders = [];
    if (!ordersTable) return;
    ordersTable.innerHTML = orders.map(order => `
        <tr>
            <td><small>${order._id.slice(-6)}</small></td>
            <td>${order.user ? order.user.name : '<span style="color:red">Silinmiş Kull.</span>'}</td>
            <td>${order.product ? order.product.name : '<span style="color:red">Silinmiş Ürün</span>'}</td>
            <td>${order.quantity}</td>
            <td>${formatCurrency(order.totalPrice)}</td>
            <td><span class="status ${order.status}">${order.status}</span></td>
            <td>
                ${order.status !== 'completed' ? `<button class="btn danger small" onclick="window.askDeleteOrder('${order._id}')">Sil</button>` : ''}
            </td>
        </tr>
    `).join('');
}

function updateStats(p, u, o) {
    if (totalProductsEl) totalProductsEl.innerText = p ? p.length : 0;
    if (totalUsersEl) totalUsersEl.innerText = u ? u.length : 0;
    if (totalOrdersEl) totalOrdersEl.innerText = o ? o.length : 0;
}

// --- GLOBAL Functions (Window Scope) ---

// 1. DELETE ACTION HANDLERS
window.askDeleteOrder = function (id) {
    deleteAction = async () => {
        try {
            const res = await fetch(`${API_BASE}/orders/${id}`, { method: 'DELETE' });
            const data = await res.json();
            if (res.ok) {
                loadData();
            } else {
                alert(data.message || 'Silinemedi');
            }
        } catch (error) { alert('Hata: ' + error.message); }
    };
    showConfirm('Siparişi Sil', 'Bu siparişi silmek istediğinize emin misiniz?');
};

window.askDeleteProduct = function (id) {
    deleteAction = async () => {
        try {
            const res = await fetch(`${API_BASE}/products/${id}`, { method: 'DELETE' });
            if (res.ok) loadData();
        } catch (error) { alert(error); }
    };
    showConfirm('Ürünü Sil', 'Bu ürünü ve ilgili geçmiş kayıtları sileceksiniz.');
};


// 2. MODAL UTILS
function showConfirm(title, text) {
    if (confirmTitle) confirmTitle.innerText = title;
    if (confirmText) confirmText.innerText = text;
    if (confirmModal) confirmModal.classList.add('show');
}

if (btnConfirmNo) {
    btnConfirmNo.onclick = () => { confirmModal.classList.remove('show'); deleteAction = null; };
}

if (btnConfirmYes) {
    btnConfirmYes.onclick = async () => {
        if (deleteAction) await deleteAction();
        confirmModal.classList.remove('show');
        deleteAction = null;
    };
}

// 3. PRODUCT MODAL LOGIC & Add Product 
if (btnAddProduct) {
    btnAddProduct.onclick = () => {
        if (productModal) productModal.classList.add('show');
    };
}

if (closeModalBtn) {
    closeModalBtn.onclick = () => {
        if (productModal) productModal.classList.remove('show');
    };
}

// Close if clicked outside
window.onclick = (event) => {
    if (event.target == productModal) productModal.classList.remove('show');
    if (event.target == confirmModal) confirmModal.classList.remove('show');
};

// Handle Product Form Submit
if (productForm) {
    productForm.onsubmit = async (e) => {
        e.preventDefault();

        const name = document.getElementById('prod-name').value;
        const price = document.getElementById('prod-price').value;
        const stock = document.getElementById('prod-stock').value;
        const description = document.getElementById('prod-desc').value;

        try {
            const res = await fetch(`${API_BASE}/products`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    price: Number(price),
                    stock: Number(stock),
                    description
                })
            });
            if (res.ok) {
                productForm.reset();
                productModal.classList.remove('show');
                loadData();
            } else {
                alert('Hata oluştu!');
            }
        } catch (e) {
            alert('Bağlantı hatası: ' + e.message);
        }
    }
}

// Refresh Orders Button
if (btnRefreshOrders) {
    btnRefreshOrders.onclick = () => {
        loadData();
        const originalText = btnRefreshOrders.innerText;
        btnRefreshOrders.innerText = 'Yenileniyor...';
        setTimeout(() => btnRefreshOrders.innerText = originalText, 500);
    };
}

// Create Order Form
if (orderForm) {
    orderForm.onsubmit = async (e) => {
        e.preventDefault();
        if (orderMessage) {
            orderMessage.textContent = 'İşleniyor...';
            orderMessage.className = 'message';
        }

        const userId = userSelect.value;
        const productId = productSelect.value;
        const quantity = document.getElementById('order-quantity').value;

        if (!userId || !productId) {
            if (orderMessage) {
                orderMessage.className = 'message error';
                orderMessage.textContent = 'Lütfen kullanıcı ve ürün seçin.';
            }
            return;
        }

        try {
            const res = await fetch(`${API_BASE}/orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, productId, quantity: Number(quantity) })
            });

            const data = await res.json();

            if (res.ok) {
                if (orderMessage) {
                    orderMessage.className = 'message success';
                    orderMessage.textContent = 'Sipariş başarıyla oluşturuldu!';
                }
                orderForm.reset();
                loadData();
            } else {
                throw new Error(data.message || 'Sipariş oluşturulamadı');
            }
        } catch (error) {
            if (orderMessage) {
                orderMessage.className = 'message error';
                orderMessage.textContent = error.message;
            }
        }
    };
}

// --- Init ---
loadData().then(async (data) => {
    // Auto seed if empty
    if (data && (!data.products || data.products.length === 0)) {
        await seedData();
    }
});

async function seedData() {
    try {
        console.log('Seeding...');
        // Create user
        await fetch(`${API_BASE}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Demo Kullanıcı', email: 'demo@test.com', password: '123' })
        });
        // Create product
        await fetch(`${API_BASE}/products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Örnek Laptop', description: 'Hızlı', price: 15000, stock: 5 })
        });
        loadData();
    } catch (e) { console.log(e); }
}
