/* DELICIOUS MART ADMIN LOGIC (PORT 3001) */
const API_URL = "http://localhost:3001/api";

let menuItems = [];
let deleteTargetId = null;
let editTargetId = null;
let revenueChartInstance = null;


function toggleTheme() {
    const body = document.body;
    const isDark = body.getAttribute('data-theme') === 'light';
    body.setAttribute('data-theme', isDark ? 'dark' : 'light');
}

function showTab(tabId, el) {
    document.querySelectorAll('.section-content').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    el.classList.add('active');
    document.getElementById('pageTitle').innerText = el.innerText;

    // Show search bar only on Menu tab
    if (tabId === 'menu') document.getElementById('searchContainer').style.display = 'flex';
    else document.getElementById('searchContainer').style.display = 'none';
}


async function loadData() {
    try {
        // A. Fetch Products (Real DB)
        const pRes = await fetch(`${API_URL}/products`);
        if (pRes.ok) menuItems = await pRes.json();

        // B. Fetch Users (Real DB)
        const uRes = await fetch(`${API_URL}/auth/users`);
        let usersList = [];
        if (uRes.ok) usersList = await uRes.json();

        // C. Fetch Orders (Assuming endpoint exists or empty array)
        let orders = [];
        try {
            // const oRes = await fetch(`${API_URL}/orders`); // Uncomment when endpoint exists
            // if(oRes.ok) orders = await oRes.json();
        } catch (e) { }

        // --- UPDATE STATS ---
        document.getElementById('statItems').innerText = menuItems.length;
        document.getElementById('statUsers').innerText = usersList.length;
        document.getElementById('statOrders').innerText = orders.length;

        const revenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
        document.getElementById('statRevenue').innerText = "₹" + revenue;

        // --- RENDER TABLES ---
        renderMenu(menuItems);
        renderUsers(usersList);

        // --- RENDER GRAPHS (GREEN THEME) ---
        renderCharts(orders);

    } catch (e) {
        console.error("Error loading data:", e);
    }
}

// --- 3. RENDER FUNCTIONS ---
function renderMenu(items) {
    const tbody = document.getElementById('menuTable');
    if (items.length === 0) {
        tbody.innerHTML = "<tr><td colspan='5' style='text-align:center; padding:20px;'>No items found. Go to 'Add Food' to create one!</td></tr>";
        return;
    }

    tbody.innerHTML = items.map((item) => `
        <tr>
            <td><img src="${item.image}" class="food-img" onerror="this.src='https://via.placeholder.com/50'"></td>
            <td>${item.name}</td>
            <td>${item.category}</td>
            <td>₹${item.price}</td>
            <td>
                <button class="action-btn btn-edit" onclick="openEdit('${item._id}')"><i class="fas fa-pen"></i></button>
                <button class="action-btn btn-delete" onclick="askDelete('${item._id}')"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

function renderUsers(users) {
    const tbody = document.getElementById('userTable');
    if (users.length === 0) {
        tbody.innerHTML = "<tr><td colspan='4' style='text-align:center;'>No users yet.</td></tr>";
        return;
    }
    tbody.innerHTML = users.map(u => `
        <tr><td>${u.name}</td><td>${u.email}</td><td>${u.role || 'User'}</td><td>${new Date(u.createdAt).toLocaleDateString()}</td></tr>
    `).join('');
}

// --- 4. ACTION LOGIC (ADD / EDIT / DELETE / SEARCH) ---

// ADD FOOD (With Category)
document.getElementById('addFoodForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const newItem = {
        name: document.getElementById('f_name').value,
        price: document.getElementById('f_price').value,
        category: document.getElementById('f_category').value, // ✅ Captures Category
        image: document.getElementById('f_image').value
    };

    try {
        const res = await fetch(`${API_URL}/products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newItem)
        });

        if (res.ok) {
            alert("✅ Item Published!");
            document.getElementById('addFoodForm').reset();
            loadData(); // Refresh List
        }
    } catch (err) { console.error(err); }
});

// DELETE
function askDelete(id) { deleteTargetId = id; document.getElementById('confirmModal').style.display = 'flex'; }
function closeConfirm() { document.getElementById('confirmModal').style.display = 'none'; deleteTargetId = null; }

document.getElementById('finalDeleteBtn').addEventListener('click', async () => {
    if (!deleteTargetId) return;
    try {
        await fetch(`${API_URL}/products/${deleteTargetId}`, { method: 'DELETE' });
        closeConfirm();
        loadData();
    } catch (err) { console.error(err); }
});

// EDIT
function openEdit(id) {
    editTargetId = id;
    const item = menuItems.find(i => i._id === id);
    if (item) {
        document.getElementById('edit_name').value = item.name;
        document.getElementById('edit_price').value = item.price;
        document.getElementById('editModal').style.display = 'flex';
    }
}
function closeEdit() { document.getElementById('editModal').style.display = 'none'; }

async function saveEdit() {
    if (!editTargetId) return;
    const updatedData = { name: document.getElementById('edit_name').value, price: document.getElementById('edit_price').value };
    try {
        await fetch(`${API_URL}/products/${editTargetId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData)
        });
        closeEdit();
        loadData();
    } catch (err) { console.error(err); }
}

// SEARCH FILTER
function filterMenu() {
    const term = document.getElementById('searchInput').value.toLowerCase();
    const filtered = menuItems.filter(i => i.name.toLowerCase().includes(term));
    renderMenu(filtered);
}

// --- 5. GRAPHS (GREEN THEME) ---
function renderCharts(orders) {
    // REVENUE CHART (Green)
    const ctx = document.getElementById('revenueChart').getContext('2d');
    if (revenueChartInstance) revenueChartInstance.destroy();

    // Logic to handle empty data safely
    const salesData = {};
    if (orders.length > 0) {
        orders.forEach(o => {
            const d = o.date ? o.date.split('T')[0] : 'Unknown';
            salesData[d] = (salesData[d] || 0) + (o.total || 0);
        });
    }

    revenueChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: Object.keys(salesData).length ? Object.keys(salesData) : ['No Data'],
            datasets: [{
                label: 'Revenue',
                data: Object.values(salesData).length ? Object.values(salesData) : [0],
                borderColor: '#00b894', // ✅ MART GREEN
                backgroundColor: 'rgba(0, 184, 148, 0.2)', // Green Fill
                borderWidth: 3,
                tension: 0.4,
                fill: true
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { grid: { color: 'rgba(200,200,200,0.1)' } } } }
    });

    // DONUT CHART
    const total = orders.length;
    const completed = orders.filter(o => o.status === 'Completed').length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    const donutCtx = document.getElementById('donutChart').getContext('2d');
    new Chart(donutCtx, {
        type: 'doughnut',
        data: {
            labels: ['Completed', 'Pending'],
            datasets: [{
                data: [completed, total - completed],
                backgroundColor: ['#00b894', '#2B3674'], // ✅ Green & Dark Blue
                borderWidth: 0
            }]
        },
        options: { cutout: '75%', plugins: { legend: { display: false } } }
    });
    document.getElementById('completePercent').innerText = percent + "%";
}

// Initial Load
loadData();