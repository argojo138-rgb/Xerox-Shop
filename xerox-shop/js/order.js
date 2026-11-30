/**
 * XeroxHub - Digital Xerox & Printing Services
 * Order Flow & Live Price Calculator Engine
 */

// Global Pricing Matrix (easily configurable)
const PRICING_CONFIG = {
  bw: {
    single: 2.00,  // ₹2 per page
    double: 3.00   // ₹3 per double-sided sheet
  },
  color: {
    single: 10.00, // ₹10 per page
    double: 15.00  // ₹15 per double-sided sheet
  },
  paperMultipliers: {
    'A4': 1.0,
    'A3': 1.8,
    'A5': 0.8,
    'Legal': 1.25,
    'Letter': 1.0
  },
  addons: {
    laminationA4: 20.00,
    laminationA3: 30.00,
    spiralBinding: 30.00,
    scanningPerPage: 5.00,
    photoPrint4x6: 15.00,
    photoPrintA4: 50.00,
    homeDeliveryFee: 40.00
  }
};

// Current Order State
let currentOrderState = {
  service: 'Xerox / Photocopy',
  serviceKey: 'xerox',
  file: null,
  printType: 'bw',
  paperSize: 'A4',
  copies: 1,
  sides: 'single',
  pageSelection: 'all',
  customPageInput: '',
  calculatedPages: 1,
  addonOption: 'none',
  deliveryType: 'shop_pickup',
  totalAmount: 2.00
};

// Parse URL Parameters for Pre-selected Service
function checkPreselectedService() {
  const urlParams = new URLSearchParams(window.location.search);
  const serviceParam = urlParams.get('service');
  const serviceSelect = document.getElementById('serviceSelect');

  if (serviceParam && serviceSelect) {
    const serviceMap = {
      'xerox': 'Xerox / Photocopy',
      'printing': 'Document Printing',
      'scanning': 'Document Scanning',
      'color-printing': 'Color Printing',
      'photo-printing': 'Photo Printing',
      'lamination': 'Lamination',
      'spiral-binding': 'Spiral Binding',
      'upload': 'Document Upload'
    };

    if (serviceMap[serviceParam]) {
      serviceSelect.value = serviceMap[serviceParam];
      currentOrderState.service = serviceMap[serviceParam];
      currentOrderState.serviceKey = serviceParam;
      
      // Auto-set print type if color printing
      if (serviceParam === 'color-printing') {
        const colorRadio = document.querySelector('input[name="printType"][value="color"]');
        if (colorRadio) colorRadio.checked = true;
        currentOrderState.printType = 'color';
      }
    }
  }
}

// Parse Custom Page Ranges (e.g. "1-5, 8, 10-12")
function parseCustomPageRanges(rangeStr) {
  if (!rangeStr || !rangeStr.trim()) return 1;

  const parts = rangeStr.split(',');
  const pageSet = new Set();

  for (let part of parts) {
    part = part.trim();
    if (!part) continue;

    if (part.includes('-')) {
      const [startStr, endStr] = part.split('-');
      const start = parseInt(startStr.trim(), 10);
      const end = parseInt(endStr.trim(), 10);

      if (!isNaN(start) && !isNaN(end) && start > 0 && end >= start) {
        // Prevent accidental memory lock for extreme inputs
        const safeLimit = Math.min(end, start + 1000);
        for (let i = start; i <= safeLimit; i++) {
          pageSet.add(i);
        }
      }
    } else {
      const pageNum = parseInt(part, 10);
      if (!isNaN(pageNum) && pageNum > 0) {
        pageSet.add(pageNum);
      }
    }
  }

  return pageSet.size > 0 ? pageSet.size : 1;
}

// Live Dynamic Price Calculator
function calculateOrderTotal() {
  const service = document.getElementById('serviceSelect')?.value || currentOrderState.service;
  const printType = document.querySelector('input[name="printType"]:checked')?.value || 'bw';
  const paperSize = document.getElementById('paperSizeSelect')?.value || 'A4';
  const copies = Math.max(1, parseInt(document.getElementById('copiesInput')?.value || '1', 10) || 1);
  const sides = document.querySelector('input[name="sides"]:checked')?.value || 'single';
  const pageSelection = document.querySelector('input[name="pageSelection"]:checked')?.value || 'all';
  const customPagesInput = document.getElementById('customPagesInput')?.value || '';
  const addonFinishing = document.getElementById('addonFinishing')?.value || 'none';
  const deliveryType = document.querySelector('input[name="deliveryType"]:checked')?.value || 'shop_pickup';

  // Determine effective page count
  let effectivePages = 1;
  if (pageSelection === 'custom') {
    effectivePages = parseCustomPageRanges(customPagesInput);
  } else {
    // If all pages and a file was uploaded with mock/simulated count, else default 5
    effectivePages = currentOrderState.file ? (currentOrderState.file.mockPages || 5) : 5;
  }

  // Base rate calculation
  const paperMultiplier = PRICING_CONFIG.paperMultipliers[paperSize] || 1.0;
  const unitRate = (PRICING_CONFIG[printType] ? PRICING_CONFIG[printType][sides] : 2.00) * paperMultiplier;
  
  let basePrintCost = unitRate * effectivePages * copies;

  // Add-on calculations
  let addonCost = 0;
  if (service.includes('Lamination') || addonFinishing === 'lamination') {
    addonCost += (paperSize === 'A3' ? PRICING_CONFIG.addons.laminationA3 : PRICING_CONFIG.addons.laminationA4) * copies;
  }
  if (service.includes('Spiral Binding') || addonFinishing === 'spiral') {
    addonCost += PRICING_CONFIG.addons.spiralBinding * copies;
  }
  if (service.includes('Scanning')) {
    basePrintCost = PRICING_CONFIG.addons.scanningPerPage * effectivePages;
  }

  // Delivery fee
  const deliveryFee = deliveryType === 'home_delivery' ? PRICING_CONFIG.addons.homeDeliveryFee : 0;

  const total = Math.max(basePrintCost + addonCost + deliveryFee, 2.00);

  // Update order state
  currentOrderState = {
    ...currentOrderState,
    service,
    printType,
    paperSize,
    copies,
    sides,
    pageSelection,
    customPageInput: customPagesInput,
    calculatedPages: effectivePages,
    addonOption: addonFinishing,
    deliveryType,
    totalAmount: total
  };

  updateSummarySidebar(effectivePages, deliveryFee);
  return total;
}

// Update Real-time Summary Sidebar Card
function updateSummarySidebar(pages, deliveryFee) {
  const summaryService = document.getElementById('summaryService');
  const summaryFile = document.getElementById('summaryFile');
  const summaryPrint = document.getElementById('summaryPrint');
  const summaryPaper = document.getElementById('summaryPaper');
  const summaryCopies = document.getElementById('summaryCopies');
  const summarySides = document.getElementById('summarySides');
  const summaryPages = document.getElementById('summaryPages');
  const summaryDelivery = document.getElementById('summaryDelivery');
  const summaryTotal = document.getElementById('summaryTotal');

  if (summaryService) summaryService.textContent = currentOrderState.service;
  if (summaryFile) summaryFile.textContent = currentOrderState.file ? currentOrderState.file.name : 'No file selected';
  if (summaryPrint) summaryPrint.textContent = currentOrderState.printType === 'color' ? 'Color Printing' : 'Black & White';
  if (summaryPaper) summaryPaper.textContent = currentOrderState.paperSize;
  if (summaryCopies) summaryCopies.textContent = `${currentOrderState.copies} ${currentOrderState.copies > 1 ? 'copies' : 'copy'}`;
  if (summarySides) summarySides.textContent = currentOrderState.sides === 'double' ? 'Double Sided' : 'Single Sided';
  if (summaryPages) summaryPages.textContent = `${pages} ${pages > 1 ? 'pages' : 'page'}`;
  if (summaryDelivery) summaryDelivery.textContent = currentOrderState.deliveryType === 'home_delivery' ? 'Home Delivery (+₹40)' : 'Shop Pickup (Free)';
  if (summaryTotal) summaryTotal.textContent = `₹ ${currentOrderState.totalAmount.toFixed(2)}`;
}

// Setup Drag & Drop File Upload Simulation
function setupFileUpload() {
  const dropzone = document.getElementById('uploadDropzone');
  const fileInput = document.getElementById('fileInput');
  const uploadStatusCard = document.getElementById('uploadStatusCard');
  const uploadFileName = document.getElementById('uploadFileName');
  const uploadFileSize = document.getElementById('uploadFileSize');
  const uploadProgressBar = document.getElementById('uploadProgressBar');
  const removeFileBtn = document.getElementById('removeFileBtn');

  if (!dropzone || !fileInput) return;

  // Open file browser on click safely (prevent double trigger/recursion)
  dropzone.addEventListener('click', (e) => {
    if (e.target !== fileInput && !e.target.closest('#uploadStatusCard')) {
      fileInput.click();
    }
  });

  fileInput.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  // Drag over states
  ['dragenter', 'dragover'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.add('drag-active');
    });
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.remove('drag-active');
    });
  });

  // Handle drop
  dropzone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (files.length > 0) {
      handleSelectedFile(files[0]);
    }
  });

  // Handle manual file selection
  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      handleSelectedFile(e.target.files[0]);
    }
  });

  // Process and simulate upload progress
  function handleSelectedFile(file) {
    const allowedExtensions = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png', '.ppt', '.pptx'];
    const fileName = file.name.toLowerCase();
    const isAllowed = allowedExtensions.some(ext => fileName.endsWith(ext));

    if (!isAllowed) {
      showToast('Invalid file format. Please upload PDF, Word, Image or PPT files.', 'error');
      return;
    }

    // Size check (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
      showToast('File size exceeds the 50MB limit.', 'error');
      return;
    }

    // Format file size
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
    const formattedSize = file.size >= 1024 * 1024 ? `${sizeInMB} MB` : `${Math.round(file.size / 1024)} KB`;

    // Show card and activate animated laser scanner on dropzone
    dropzone.classList.add('uploading');
    uploadStatusCard.style.display = 'block';
    uploadFileName.textContent = file.name;
    uploadFileSize.textContent = `${formattedSize} • Scanning & Uploading...`;
    uploadProgressBar.style.width = '0%';

    let progress = 0;
    const interval = setInterval(() => {
      progress += 25;
      uploadProgressBar.style.width = `${progress}%`;

      if (progress >= 100) {
        clearInterval(interval);
        dropzone.classList.remove('uploading');
        uploadFileSize.textContent = `${formattedSize} • Upload complete`;
        
        // Mock page count based on size / type
        const mockPages = file.name.endsWith('.pdf') ? Math.max(3, Math.min(25, Math.floor(file.size / 250000))) : 1;
        currentOrderState.file = {
          name: file.name,
          size: formattedSize,
          type: file.type || 'Document',
          mockPages: mockPages
        };

        showToast(`Document "${file.name}" uploaded successfully!`, 'success');
        calculateOrderTotal();
      }
    }, 120);
  }

  // Remove file handler
  if (removeFileBtn) {
    removeFileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dropzone.classList.remove('uploading');
      currentOrderState.file = null;
      fileInput.value = '';
      uploadStatusCard.style.display = 'none';
      uploadProgressBar.style.width = '0%';
      showToast('Document removed', 'info');
      calculateOrderTotal();
    });
  }
}

// Delivery Method Radio Toggle (Show/Hide address fields)
function setupDeliveryToggle() {
  const deliveryRadios = document.querySelectorAll('input[name="deliveryType"]');
  const homeDeliveryFields = document.getElementById('homeDeliveryFields');

  deliveryRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      if (e.target.value === 'home_delivery') {
        homeDeliveryFields.style.display = 'block';
      } else {
        homeDeliveryFields.style.display = 'none';
      }
      calculateOrderTotal();
    });
  });
}

// Page Selection Toggle (All vs Custom Pages)
function setupPageSelectionToggle() {
  const pageRadios = document.querySelectorAll('input[name="pageSelection"]');
  const customPagesInputGroup = document.getElementById('customPagesInputGroup');
  const customPagesInput = document.getElementById('customPagesInput');

  pageRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      if (e.target.value === 'custom') {
        customPagesInputGroup.style.display = 'block';
      } else {
        customPagesInputGroup.style.display = 'none';
      }
      calculateOrderTotal();
    });
  });

  if (customPagesInput) {
    customPagesInput.addEventListener('input', () => {
      calculateOrderTotal();
    });
  }
}

// Generate Unique Order ID (Format: XRH-YYYYMMDD-XXX)
function generateOrderId() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const randomNum = Math.floor(100 + Math.random() * 900);
  return `XRH-${year}${month}${day}-${randomNum}`;
}

// Handle Order Form Submission
function setupOrderSubmission() {
  const orderForm = document.getElementById('orderForm');
  const confirmModal = document.getElementById('orderConfirmModal');
  const closeModalBtns = document.querySelectorAll('.close-modal-trigger');

  if (!orderForm) return;

  orderForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Check document upload
    if (!currentOrderState.file) {
      showToast('Please upload a document before placing the order.', 'warning');
      const dropzone = document.getElementById('uploadDropzone');
      dropzone.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    // Customer field validation
    const customerName = document.getElementById('customerName')?.value.trim();
    const customerPhone = document.getElementById('customerPhone')?.value.trim();
    const customerEmail = document.getElementById('customerEmail')?.value.trim();
    const instructions = document.getElementById('instructions')?.value.trim() || '';

    if (!customerName || !customerPhone || !customerEmail) {
      showToast('Please provide your name, phone number, and email address.', 'warning');
      return;
    }

    // Phone validation
    const phoneRegex = /^[0-9+\s-]{10,15}$/;
    if (!phoneRegex.test(customerPhone)) {
      showToast('Please enter a valid phone number.', 'error');
      return;
    }

    // Delivery fields validation if Home Delivery
    let address = '', city = '', pincode = '';
    if (currentOrderState.deliveryType === 'home_delivery') {
      address = document.getElementById('customerAddress')?.value.trim();
      city = document.getElementById('customerCity')?.value.trim();
      pincode = document.getElementById('customerPincode')?.value.trim();

      if (!address || !city || !pincode) {
        showToast('Please provide your complete delivery address, city, and pincode.', 'warning');
        return;
      }
    }

    // Create Order Object
    const newOrderId = generateOrderId();
    const newOrder = {
      id: newOrderId,
      service: currentOrderState.service,
      fileName: currentOrderState.file.name,
      fileSize: currentOrderState.file.size,
      printType: currentOrderState.printType,
      paperSize: currentOrderState.paperSize,
      copies: currentOrderState.copies,
      sides: currentOrderState.sides,
      pageSelection: currentOrderState.pageSelection,
      pageCount: currentOrderState.calculatedPages,
      totalAmount: currentOrderState.totalAmount,
      customerName: customerName,
      customerPhone: customerPhone,
      customerEmail: customerEmail,
      deliveryType: currentOrderState.deliveryType,
      address: address,
      city: city,
      pincode: pincode,
      instructions: instructions,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    // Save to localStorage
    const existingOrders = JSON.parse(localStorage.getItem('xerox_orders') || '[]');
    existingOrders.unshift(newOrder);
    localStorage.setItem('xerox_orders', JSON.stringify(existingOrders));

    // Show Confirmation Modal
    displayConfirmationModal(newOrder);
  });

  // Modal close handlers (button and backdrop click)
  closeModalBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      confirmModal.classList.remove('active');
    });
  });

  confirmModal.addEventListener('click', (e) => {
    if (e.target === confirmModal) {
      confirmModal.classList.remove('active');
    }
  });
}

// Display Order Confirmation Modal
function displayConfirmationModal(order) {
  const modal = document.getElementById('orderConfirmModal');
  const confirmOrderId = document.getElementById('confirmOrderId');
  const confirmService = document.getElementById('confirmService');
  const confirmAmount = document.getElementById('confirmAmount');
  const confirmDelivery = document.getElementById('confirmDelivery');
  const trackOrderBtn = document.getElementById('confirmTrackBtn');

  if (confirmOrderId) confirmOrderId.textContent = order.id;
  if (confirmService) confirmService.textContent = order.service;
  if (confirmAmount) confirmAmount.textContent = `₹ ${order.totalAmount.toFixed(2)}`;
  if (confirmDelivery) confirmDelivery.textContent = order.deliveryType === 'home_delivery' ? 'Home Delivery' : 'Shop Pickup';
  
  if (trackOrderBtn) {
    trackOrderBtn.href = `track-order.html?orderId=${encodeURIComponent(order.id)}`;
  }

  const downloadBillBtn = document.getElementById('confirmDownloadBillBtn');
  if (downloadBillBtn) {
    // Clone and replace to prevent duplicate event listeners on subsequent orders
    const newBtn = downloadBillBtn.cloneNode(true);
    downloadBillBtn.parentNode.replaceChild(newBtn, downloadBillBtn);
    newBtn.addEventListener('click', () => {
      if (typeof window.downloadOrderInvoicePDF === 'function') {
        window.downloadOrderInvoicePDF(order);
      }
    });
  }

  modal.classList.add('active');
  showToast('Order placed successfully!', 'success');
}

// Attach Event Listeners to all calculator controls
function attachCalculatorEvents() {
  const inputs = [
    'serviceSelect',
    'paperSizeSelect',
    'copiesInput',
    'addonFinishing'
  ];

  inputs.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('change', calculateOrderTotal);
      el.addEventListener('input', calculateOrderTotal);
    }
  });

  const radioNames = ['printType', 'sides', 'pageSelection', 'deliveryType'];
  radioNames.forEach(name => {
    const radios = document.querySelectorAll(`input[name="${name}"]`);
    radios.forEach(radio => {
      radio.addEventListener('change', calculateOrderTotal);
    });
  });
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
  checkPreselectedService();
  setupFileUpload();
  setupDeliveryToggle();
  setupPageSelectionToggle();
  attachCalculatorEvents();
  setupOrderSubmission();
  calculateOrderTotal();
});
