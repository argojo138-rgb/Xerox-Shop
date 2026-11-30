/**
 * XeroxHub - Digital Xerox & Printing Services
 * Admin Panel & Order Management Engine
 */

let currentOrdersList = [];
let activeFilter = 'all';
let searchQuery = '';
let activeSort = 'newest';


// Load Orders from localStorage and compute metrics
function loadOrdersAndRender() {
  currentOrdersList = JSON.parse(localStorage.getItem('xerox_orders') || '[]');
  updateDashboardMetrics();
  renderOrdersTable();
}

// Update KPI Metric Cards
function updateDashboardMetrics() {
  const totalCount = currentOrdersList.length;
  const pendingCount = currentOrdersList.filter(o => o.status === 'pending').length;
  const printingCount = currentOrdersList.filter(o => o.status === 'printing').length;
  const completedCount = currentOrdersList.filter(o => o.status === 'completed').length;

  // Compute Today's Revenue
  const todayStr = new Date().toISOString().split('T')[0];
  const todayRevenue = currentOrdersList
    .filter(o => o.createdAt && o.createdAt.startsWith(todayStr) && o.status !== 'cancelled')
    .reduce((sum, o) => sum + (parseFloat(o.totalAmount) || 0), 0);

  // Set Metric elements
  document.getElementById('metricTotalOrders').textContent = totalCount;
  document.getElementById('metricPendingOrders').textContent = pendingCount;
  document.getElementById('metricPrintingOrders').textContent = printingCount;
  document.getElementById('metricCompletedOrders').textContent = completedCount;
  document.getElementById('metricTodayRevenue').textContent = `₹ ${todayRevenue.toFixed(2)}`;
}

// Filter and Sort Orders
function getFilteredAndSortedOrders() {
  let filtered = [...currentOrdersList];

  // Search filter
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(o => 
      o.id.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerPhone.includes(q) ||
      o.service.toLowerCase().includes(q)
    );
  }

  // Status Filter
  if (activeFilter !== 'all') {
    filtered = filtered.filter(o => o.status === activeFilter);
  }

  // Sort
  if (activeSort === 'newest') {
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } else if (activeSort === 'oldest') {
    filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  } else if (activeSort === 'highest') {
    filtered.sort((a, b) => b.totalAmount - a.totalAmount);
  }

  return filtered;
}

// Render Orders Data Table
function renderOrdersTable() {
  const tableBody = document.getElementById('ordersTableBody');
  const emptyRow = document.getElementById('noOrdersRow');
  if (!tableBody) return;

  const orders = getFilteredAndSortedOrders();

  if (orders.length === 0) {
    tableBody.innerHTML = '';
    if (emptyRow) emptyRow.style.display = 'table-row';
    return;
  }

  if (emptyRow) emptyRow.style.display = 'none';

  tableBody.innerHTML = orders.map(order => {
    return `
      <tr data-order-id="${order.id}">
        <td>
          <strong>${order.id}</strong>
          <div style="font-size: 0.75rem; color: #94A3B8;">${new Date(order.createdAt).toLocaleDateString('en-IN')}</div>
        </td>
        <td>
          <div style="font-weight: 600;">${escapeHtml(order.customerName)}</div>
          <div style="font-size: 0.8rem; color: #94A3B8;">${escapeHtml(order.customerPhone)}</div>
        </td>
        <td>
          <div>${escapeHtml(order.service)}</div>
          <div style="font-size: 0.8rem; color: #94A3B8;">${escapeHtml(order.fileName)}</div>
        </td>
        <td>
          <select class="status-select" onchange="updateOrderStatus('${order.id}', this.value)">
            <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
            <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
            <option value="printing" ${order.status === 'printing' ? 'selected' : ''}>Printing</option>
            <option value="ready" ${order.status === 'ready' ? 'selected' : ''}>Ready</option>
            <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>Completed</option>
            <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
          </select>
        </td>
        <td>
          <strong style="color: #60A5FA;">₹ ${Number(order.totalAmount).toFixed(2)}</strong>
        </td>
        <td>
          <div class="action-btn-group">
            <button class="action-btn" title="View Details" onclick="viewOrderModal('${order.id}')">
              <i class="fa-solid fa-eye"></i>
            </button>
            <button class="action-btn" title="Download Bill / Invoice (PDF)" onclick="downloadOrderInvoicePDF('${order.id}')" style="color: #60A5FA;">
              <i class="fa-solid fa-file-pdf"></i>
            </button>
            <button class="action-btn delete-btn" title="Delete Order" onclick="deleteOrder('${order.id}')">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

// Update Status from Table
window.updateOrderStatus = function(orderId, newStatus) {
  const index = currentOrdersList.findIndex(o => o.id === orderId);
  if (index !== -1) {
    currentOrdersList[index].status = newStatus;
    localStorage.setItem('xerox_orders', JSON.stringify(currentOrdersList));
    updateDashboardMetrics();

    // Trigger visual status update animation on table row
    const row = document.querySelector(`tr[data-order-id="${orderId}"]`);
    if (row) {
      row.classList.remove('row-status-updated');
      void row.offsetWidth; // force reflow
      row.classList.add('row-status-updated');
    }

    // Re-render if active filter is strictly filtering statuses
    if (activeFilter !== 'all' && activeFilter !== newStatus) {
      setTimeout(() => {
        renderOrdersTable();
      }, 600);
    }

    showToast(`Order ${orderId} marked as ${newStatus.toUpperCase()}`, 'success');
  }
};

// View Order Modal
window.viewOrderModal = function(orderId) {
  const order = currentOrdersList.find(o => o.id === orderId);
  if (!order) return;

  document.getElementById('modalDetailId').textContent = order.id;
  document.getElementById('modalDetailDate').textContent = new Date(order.createdAt).toLocaleString('en-IN');
  document.getElementById('modalDetailCustomer').textContent = `${order.customerName} (${order.customerPhone})`;
  document.getElementById('modalDetailEmail').textContent = order.customerEmail || 'N/A';
  document.getElementById('modalDetailService').textContent = order.service;
  document.getElementById('modalDetailFile').textContent = `${order.fileName} (${order.fileSize || 'N/A'})`;
  document.getElementById('modalDetailSpecs').textContent = `${order.paperSize}, ${order.printType.toUpperCase()}, ${order.sides} sided, ${order.copies} copy(s), ${order.pageCount} pages`;
  document.getElementById('modalDetailDelivery').textContent = order.deliveryType === 'home_delivery' 
    ? `Home Delivery: ${order.address || ''}, ${order.city || ''} - ${order.pincode || ''}`
    : 'Shop Counter Pickup';
  document.getElementById('modalDetailInstructions').textContent = order.instructions || 'None provided';
  document.getElementById('modalDetailTotal').textContent = `₹ ${Number(order.totalAmount).toFixed(2)}`;
  
  const statusBadge = document.getElementById('modalDetailStatus');
  statusBadge.className = `status-badge ${order.status}`;
  statusBadge.textContent = order.status;

  const modalDownloadBtn = document.getElementById('adminModalDownloadBillBtn');
  if (modalDownloadBtn) {
    modalDownloadBtn.onclick = () => {
      if (typeof window.downloadOrderInvoicePDF === 'function') {
        window.downloadOrderInvoicePDF(order);
      }
    };
  }

  const modal = document.getElementById('adminOrderModal');
  modal.classList.add('active');
};

// Delete Order
window.deleteOrder = function(orderId) {
  if (confirm(`Are you sure you want to delete order ${orderId}? This cannot be undone.`)) {
    currentOrdersList = currentOrdersList.filter(o => o.id !== orderId);
    localStorage.setItem('xerox_orders', JSON.stringify(currentOrdersList));
    loadOrdersAndRender();
    showToast(`Order ${orderId} has been deleted.`, 'info');
  }
};

// Reset / Seed Demo Orders
function setupDataReset() {
  const resetBtn = document.getElementById('resetDemoDataBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      localStorage.removeItem('xerox_orders');
      // Trigger main.js re-seeding
      if (typeof initDemoOrders === 'function') {
        initDemoOrders();
      }
      loadOrdersAndRender();
      showToast('Demo orders restored successfully!', 'success');
    });
  }
}

// Setup Filters & Search
function setupToolbarControls() {
  const searchInput = document.getElementById('adminSearchInput');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const sortSelect = document.getElementById('adminSortSelect');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderOrdersTable();
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.getAttribute('data-status');
      renderOrdersTable();
    });
  });

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      activeSort = e.target.value;
      renderOrdersTable();
    });
  }

  // Close modal trigger (button and backdrop click)
  const closeModalBtns = document.querySelectorAll('.close-admin-modal');
  const modal = document.getElementById('adminOrderModal');
  closeModalBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (modal) modal.classList.remove('active');
    });
  });

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  }
}

if (typeof window.escapeHtml !== 'function') {
  window.escapeHtml = function(str) {
    if (!str) return '';
    return String(str).replace(/[&<>'"]/g, 
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  };
}

const ADMIN_AUTH_KEY = 'xerox_admin_auth';

// Check if admin is currently authenticated
function isAdminAuthenticated() {
  return localStorage.getItem(ADMIN_AUTH_KEY) === 'true';
}

// Show the appropriate section (Login form or Dashboard)
function renderAuthViewState() {
  const loginSection = document.getElementById('adminLoginSection');
  const dashboardSection = document.getElementById('adminDashboardSection');

  if (isAdminAuthenticated()) {
    if (loginSection) loginSection.style.display = 'none';
    if (dashboardSection) dashboardSection.style.display = 'block';
    loadOrdersAndRender();
  } else {
    if (loginSection) loginSection.style.display = 'flex';
    if (dashboardSection) dashboardSection.style.display = 'none';
    const err = document.getElementById('loginErrorMsg');
    if (err) err.style.display = 'none';
    const pwdInput = document.getElementById('adminPassword');
    if (pwdInput) pwdInput.value = '';
  }
}

// Setup Login Form, Password Toggle, and Logout
function setupAdminAuth() {
  const loginForm = document.getElementById('adminLoginForm');
  const usernameInput = document.getElementById('adminUsername');
  const passwordInput = document.getElementById('adminPassword');
  const errorMsg = document.getElementById('loginErrorMsg');
  const togglePwdBtn = document.getElementById('togglePasswordBtn');
  const togglePwdIcon = document.getElementById('togglePasswordIcon');

  // Toggle password visibility
  if (togglePwdBtn && passwordInput && togglePwdIcon) {
    togglePwdBtn.addEventListener('click', () => {
      const isPassword = passwordInput.getAttribute('type') === 'password';
      passwordInput.setAttribute('type', isPassword ? 'text' : 'password');
      togglePwdIcon.className = isPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
    });
  }

  // Handle Login submission
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const user = usernameInput ? usernameInput.value.trim().toLowerCase() : '';
      const pass = passwordInput ? passwordInput.value.trim() : '';

      // Accepted credentials: user 'admin', pass 'admin' or 'admin123'
      if (user === 'admin' && (pass === 'admin' || pass === 'admin123')) {
        localStorage.setItem(ADMIN_AUTH_KEY, 'true');
        if (errorMsg) errorMsg.style.display = 'none';
        renderAuthViewState();
        showToast('Welcome back, Store Manager!', 'success');
      } else {
        if (errorMsg) {
          errorMsg.style.display = 'block';
          errorMsg.animate([
            { transform: 'translateX(-5px)' },
            { transform: 'translateX(5px)' },
            { transform: 'translateX(-3px)' },
            { transform: 'translateX(0)' }
          ], { duration: 300 });
        }
      }
    });
  }

  // Handle Logout
  const logoutBtn = document.getElementById('adminLogoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem(ADMIN_AUTH_KEY);
      renderAuthViewState();
      showToast('Logged out successfully.', 'info', 2500);
    });
  }
}

// DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  setupAdminAuth();
  setupToolbarControls();
  setupDataReset();
  renderAuthViewState();
});

