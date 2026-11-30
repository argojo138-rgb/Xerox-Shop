/**
 * XeroxHub - Digital Xerox & Printing Services
 * Order Tracking & Timeline Visualizer
 */

const ORDER_STAGES = [
  { key: 'pending', label: 'Order Received', icon: 'fa-file-invoice' },
  { key: 'processing', label: 'Document Processing', icon: 'fa-file-shield' },
  { key: 'printing', label: 'Printing', icon: 'fa-print' },
  { key: 'ready', label: 'Ready for Pickup', icon: 'fa-box-archive' },
  { key: 'completed', label: 'Completed', icon: 'fa-circle-check' }
];

// Helper to get stage index
function getStageIndex(statusKey) {
  const map = {
    'pending': 0,
    'processing': 1,
    'printing': 2,
    'ready': 3,
    'completed': 4,
    'cancelled': -1
  };
  return map[statusKey] !== undefined ? map[statusKey] : 0;
}

// Find order by ID in localStorage
function findOrderById(orderId) {
  if (!orderId) return null;
  const orders = JSON.parse(localStorage.getItem('xerox_orders') || '[]');
  const cleanedQuery = orderId.trim().toUpperCase();
  return orders.find(o => o.id.toUpperCase() === cleanedQuery) || null;
}

let currentTrackedOrder = null;

// Dynamically compute and animate progress line for desktop or mobile
function updateProgressLine() {
  if (!currentTrackedOrder) return;
  const progressLine = document.getElementById('timelineProgressLine');
  if (!progressLine) return;

  if (currentTrackedOrder.status === 'cancelled') {
    progressLine.style.width = '0%';
    progressLine.style.height = '0%';
    return;
  }

  const stageIndex = getStageIndex(currentTrackedOrder.status);
  const percentage = stageIndex <= 0 ? 0 : (stageIndex / (ORDER_STAGES.length - 1)) * 100;

  if (window.innerWidth <= 768) {
    progressLine.style.height = `${percentage}%`;
    progressLine.style.width = '4px';
  } else {
    progressLine.style.width = `${percentage}%`;
    progressLine.style.height = '4px';
  }
}

window.addEventListener('resize', updateProgressLine);

// Render Tracking Timeline and Order Info
function renderTracking(order) {
  currentTrackedOrder = order;
  const resultContainer = document.getElementById('trackingResult');
  const emptyState = document.getElementById('trackingEmptyState');
  const notFoundState = document.getElementById('trackingNotFound');

  if (!order) {
    if (resultContainer) resultContainer.style.display = 'none';
    if (emptyState) emptyState.style.display = 'none';
    if (notFoundState) notFoundState.style.display = 'block';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';
  if (notFoundState) notFoundState.style.display = 'none';
  if (resultContainer) resultContainer.style.display = 'block';

  // Update Header & Status
  document.getElementById('trackDisplayId').textContent = order.id;
  document.getElementById('trackCreatedDate').textContent = new Date(order.createdAt).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });

  const stageIndex = getStageIndex(order.status);
  const timelineNodes = document.querySelectorAll('.timeline-node');
  const progressLine = document.getElementById('timelineProgressLine');

  // Handle Cancelled Case
  const cancelledAlert = document.getElementById('cancelledAlert');
  if (order.status === 'cancelled') {
    if (cancelledAlert) cancelledAlert.style.display = 'flex';
    if (progressLine) progressLine.style.width = '0%';
    timelineNodes.forEach(node => {
      node.className = 'timeline-node';
    });
  } else {
    if (cancelledAlert) cancelledAlert.style.display = 'none';
    
    // Animate progress line
    updateProgressLine();

    // Set node classes
    timelineNodes.forEach((node, idx) => {
      node.className = 'timeline-node';
      if (idx < stageIndex) {
        node.classList.add('completed');
      } else if (idx === stageIndex) {
        node.classList.add('current');
      }
    });
  }

  // Populate Order Details Card
  document.getElementById('detailService').textContent = order.service;
  document.getElementById('detailFile').textContent = order.fileName;
  document.getElementById('detailPrintType').textContent = order.printType === 'color' ? 'Color Printing' : 'Black & White';
  document.getElementById('detailPaperSize').textContent = order.paperSize;
  document.getElementById('detailCopies').textContent = `${order.copies} copy(s)`;
  document.getElementById('detailSides').textContent = order.sides === 'double' ? 'Double Sided' : 'Single Sided';
  document.getElementById('detailPages').textContent = `${order.pageCount} page(s)`;
  document.getElementById('detailDelivery').textContent = order.deliveryType === 'home_delivery' 
    ? `Home Delivery: ${order.address || ''}, ${order.city || ''} - ${order.pincode || ''}`
    : 'Shop Pickup (Counter #1)';
  document.getElementById('detailCustomer').textContent = `${order.customerName} (${order.customerPhone})`;
  document.getElementById('detailTotal').textContent = `₹ ${Number(order.totalAmount).toFixed(2)}`;

  if (order.instructions) {
    document.getElementById('detailInstructionsRow').style.display = 'flex';
    document.getElementById('detailInstructions').textContent = order.instructions;
  } else {
    document.getElementById('detailInstructionsRow').style.display = 'none';
  }
}

// Search Handler
function handleTrackSearch(queryId) {
  if (!queryId || !queryId.trim()) {
    showToast('Please enter a valid Order ID.', 'warning');
    return;
  }

  const order = findOrderById(queryId);
  renderTracking(order);

  if (order) {
    showToast(`Found details for ${order.id}`, 'success');
  }
}

// Print / Invoice Generator
function setupInvoicePrint() {
  const printBtn = document.getElementById('printReceiptBtn');
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      if (currentTrackedOrder && typeof window.downloadOrderInvoicePDF === 'function') {
        window.downloadOrderInvoicePDF(currentTrackedOrder);
      } else {
        window.print();
      }
    });
  }
}

// Initialize Tracking Page
document.addEventListener('DOMContentLoaded', () => {
  const searchForm = document.getElementById('trackingSearchForm');
  const searchInput = document.getElementById('trackingOrderIdInput');
  const quickDemoBtns = document.querySelectorAll('.quick-id-pill');

  if (searchForm && searchInput) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleTrackSearch(searchInput.value);
    });
  }

  // Quick Demo ID Click
  quickDemoBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const orderId = btn.getAttribute('data-order-id');
      if (searchInput) searchInput.value = orderId;
      handleTrackSearch(orderId);
    });
  });

  // Check URL query parameters
  const urlParams = new URLSearchParams(window.location.search);
  const orderIdParam = urlParams.get('orderId');
  if (orderIdParam) {
    if (searchInput) searchInput.value = orderIdParam;
    handleTrackSearch(orderIdParam);
  }

  setupInvoicePrint();
});
