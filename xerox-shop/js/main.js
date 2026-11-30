/**
 * XeroxHub - Digital Xerox & Printing Services
 * Global JavaScript Module
 */

// Initialize Demo Orders in localStorage if not already present
function initDemoOrders() {
  const existingOrders = localStorage.getItem('xerox_orders');
  if (!existingOrders) {
    const demoOrders = [
      {
        id: 'XRH-20260909-001',
        service: 'Xerox / Photocopy',
        fileName: 'Project_Final_Thesis_v2.pdf',
        fileSize: '4.2 MB',
        printType: 'bw',
        paperSize: 'A4',
        copies: 3,
        sides: 'double',
        pageSelection: 'all',
        pageCount: 45,
        totalAmount: 270.00,
        customerName: 'Aarav Sharma',
        customerPhone: '+91 98765 43210',
        customerEmail: 'aarav.sharma@example.com',
        deliveryType: 'shop_pickup',
        address: '',
        instructions: 'Please staple each set on the top-left corner.',
        status: 'printing',
        createdAt: '2026-09-09T14:30:00.000Z'
      },
      {
        id: 'XRH-20260909-002',
        service: 'Color Printing',
        fileName: 'Marketing_Brochure_Q3.pdf',
        fileSize: '12.8 MB',
        printType: 'color',
        paperSize: 'A4',
        copies: 10,
        sides: 'single',
        pageSelection: 'all',
        pageCount: 4,
        totalAmount: 400.00,
        customerName: 'Priya Sundaram',
        customerPhone: '+91 94432 12345',
        customerEmail: 'priya.s@creativepulse.in',
        deliveryType: 'home_delivery',
        address: '42, Crescent Park Avenue, Block C',
        city: 'Chennai',
        pincode: '600028',
        instructions: 'Glossy 100 GSM paper requested if possible.',
        status: 'processing',
        createdAt: '2026-09-09T16:15:00.000Z'
      },
      {
        id: 'XRH-20260909-003',
        service: 'Spiral Binding',
        fileName: 'Engineering_Lab_Manual.pdf',
        fileSize: '8.1 MB',
        printType: 'bw',
        paperSize: 'A4',
        copies: 1,
        sides: 'single',
        pageSelection: 'custom',
        pageCount: 65,
        totalAmount: 180.00,
        customerName: 'Karthik Raja',
        customerPhone: '+91 98840 55678',
        customerEmail: 'karthik.r@techmail.com',
        deliveryType: 'shop_pickup',
        address: '',
        instructions: 'Blue transparent front sheet & black back cover.',
        status: 'ready',
        createdAt: '2026-09-09T11:00:00.000Z'
      },
      {
        id: 'XRH-20260909-004',
        service: 'Lamination',
        fileName: 'Degree_Certificate_Original.pdf',
        fileSize: '2.5 MB',
        printType: 'color',
        paperSize: 'A4',
        copies: 2,
        sides: 'single',
        pageSelection: 'all',
        pageCount: 1,
        totalAmount: 60.00,
        customerName: 'Ananya Verma',
        customerPhone: '+91 97722 33445',
        customerEmail: 'ananya.v@outlook.com',
        deliveryType: 'shop_pickup',
        address: '',
        instructions: 'Handle with extreme care, high-gloss 250 micron pouch.',
        status: 'completed',
        createdAt: '2026-09-08T18:45:00.000Z'
      }
    ];
    localStorage.setItem('xerox_orders', JSON.stringify(demoOrders));
  }
}

// Global Toast Notification Function
function showToast(message, type = 'success', duration = 4000) {
  let toastContainer = document.getElementById('toastContainer');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toastContainer';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  let iconClass = 'fa-circle-check';
  if (type === 'error') iconClass = 'fa-circle-xmark';
  if (type === 'warning') iconClass = 'fa-triangle-exclamation';
  if (type === 'info') iconClass = 'fa-circle-info';

  toast.innerHTML = `
    <i class="fa-solid ${iconClass} toast-icon"></i>
    <div class="toast-content">${message}</div>
  `;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast-hide');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }, duration);
}

// Mobile Menu Navigation & Sticky Header
function setupNavigation() {
  const hamburger = document.getElementById('hamburgerBtn');
  const navMenu = document.getElementById('navMenu');
  const siteHeader = document.querySelector('.site-header');

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('active');
      hamburger.setAttribute('aria-expanded', isOpen);
      hamburger.innerHTML = isOpen 
        ? '<i class="fa-solid fa-xmark"></i>' 
        : '<i class="fa-solid fa-bars"></i>';
    });

    // Close menu when clicking any link inside
    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        if (navMenu.classList.contains('active')) {
          navMenu.classList.remove('active');
          hamburger.setAttribute('aria-expanded', 'false');
          hamburger.innerHTML = '<i class="fa-solid fa-bars"></i>';
        }
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!navMenu.contains(e.target) && !hamburger.contains(e.target) && navMenu.classList.contains('active')) {
        navMenu.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.innerHTML = '<i class="fa-solid fa-bars"></i>';
      }
    });
  }

  // Scroll Header Effect
  if (siteHeader) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 20) {
        siteHeader.classList.add('scrolled');
      } else {
        siteHeader.classList.remove('scrolled');
      }
    });
  }

  // Active link highlighter
  const navLinks = document.querySelectorAll('.nav-link');
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

// Floating Document & Interactive Canvas Particle Network for Hero Section
function setupHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let animationFrameId;
  let particles = [];
  let mouse = { x: -1000, y: -1000, radius: 100 };

  function resizeCanvas() {
    if (!canvas.parentElement) return;
    canvas.width = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = -1000;
    mouse.y = -1000;
  });

  const particleCount = Math.min(42, Math.floor(window.innerWidth / 30));
  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 2.5 + 1.2,
      speedX: (Math.random() - 0.5) * 0.45,
      speedY: (Math.random() - 0.5) * 0.45 - 0.25, // Subtle upward drift
      opacity: Math.random() * 0.45 + 0.15,
      isDocument: i % 4 === 0, // Stylized floating document icon
      width: 14,
      height: 18,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.012
    });
  }

  function renderParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw faint digital photon network lines between nearby particles
    for (let a = 0; a < particles.length; a++) {
      for (let b = a + 1; b < particles.length; b++) {
        const dx = particles[a].x - particles[b].x;
        const dy = particles[a].y - particles[b].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 110) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(6, 182, 212, ${(1 - dist / 110) * 0.14})`;
          ctx.lineWidth = 0.75;
          ctx.moveTo(particles[a].x, particles[a].y);
          ctx.lineTo(particles[b].x, particles[b].y);
          ctx.stroke();
        }
      }
    }

    particles.forEach(p => {
      p.x += p.speedX;
      p.y += p.speedY;
      p.rotation += p.rotationSpeed;

      // Mouse interactive repelling
      const mDx = p.x - mouse.x;
      const mDy = p.y - mouse.y;
      const mDist = Math.sqrt(mDx * mDx + mDy * mDy);
      if (mDist < mouse.radius && mDist > 0) {
        const force = (mouse.radius - mDist) / mouse.radius;
        p.x += (mDx / mDist) * force * 2;
        p.y += (mDy / mDist) * force * 2;
      }

      // Wrap-around bounds
      if (p.x < -20) p.x = canvas.width + 20;
      if (p.x > canvas.width + 20) p.x = -20;
      if (p.y < -20) p.y = canvas.height + 20;
      if (p.y > canvas.height + 20) p.y = -20;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      if (p.isDocument) {
        ctx.fillStyle = `rgba(37, 99, 235, ${p.opacity * 0.85})`;
        ctx.strokeStyle = `rgba(255, 255, 255, ${p.opacity * 0.9})`;
        ctx.lineWidth = 1;
        ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
        ctx.strokeRect(-p.width / 2, -p.height / 2, p.width, p.height);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(6, 182, 212, ${p.opacity})`;
        ctx.fill();
      }

      ctx.restore();
    });

    animationFrameId = requestAnimationFrame(renderParticles);
  }

  renderParticles();
}

// ==========================================================================
// Professional Invoice & Bill PDF Generator (Download / Print)
// ==========================================================================
window.downloadOrderInvoicePDF = function(orderOrId) {
  let order = orderOrId;
  if (typeof orderOrId === 'string') {
    const orders = JSON.parse(localStorage.getItem('xerox_orders') || '[]');
    order = orders.find(o => o.id === orderOrId);
  }

  if (!order) {
    showToast('Order data not found for generating invoice.', 'error');
    return;
  }

  const invoiceDate = new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
  const invoiceTime = new Date(order.createdAt || Date.now()).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit'
  });

  const total = Number(order.totalAmount || 0);
  const deliveryFee = order.deliveryType === 'home_delivery' ? 40.00 : 0.00;
  const printCost = Math.max(0, total - deliveryFee);
  
  // 18% GST calculation (9% CGST + 9% SGST inclusive)
  const taxableValue = (total / 1.18).toFixed(2);
  const totalGst = (total - taxableValue).toFixed(2);
  const halfGst = (totalGst / 2).toFixed(2);

  const invoiceHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>XeroxHub_Bill_${order.id}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Outfit:wght@600;700;800&display=swap');
    
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      color: #0F172A;
      background: #F8FAFC;
      line-height: 1.5;
      padding: 20px;
    }
    .action-bar {
      max-width: 800px;
      margin: 0 auto 20px auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #FFFFFF;
      padding: 12px 20px;
      border-radius: 10px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.06);
    }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 20px;
      font-size: 14px;
      font-weight: 600;
      border-radius: 6px;
      border: none;
      cursor: pointer;
      text-decoration: none;
    }
    .btn-primary {
      background: #2563EB;
      color: #FFFFFF;
    }
    .btn-secondary {
      background: #E2E8F0;
      color: #334155;
    }
    .invoice-wrapper {
      max-width: 800px;
      margin: 0 auto;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 12px;
      padding: 40px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.04);
    }
    .header-table {
      width: 100%;
      margin-bottom: 30px;
      border-bottom: 2px solid #2563EB;
      padding-bottom: 20px;
    }
    .brand-title {
      font-family: 'Outfit', sans-serif;
      font-size: 26px;
      font-weight: 800;
      color: #0F172A;
    }
    .brand-title span {
      color: #2563EB;
    }
    .company-details {
      font-size: 12px;
      color: #64748B;
      line-height: 1.4;
      margin-top: 5px;
    }
    .invoice-badge {
      text-align: right;
    }
    .badge-title {
      font-family: 'Outfit', sans-serif;
      font-size: 22px;
      font-weight: 800;
      color: #2563EB;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .badge-id {
      font-size: 14px;
      font-weight: 700;
      color: #0F172A;
      margin-top: 4px;
    }
    .badge-date {
      font-size: 12px;
      color: #64748B;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
      margin-bottom: 30px;
    }
    .meta-box-title {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #64748B;
      margin-bottom: 8px;
    }
    .meta-name {
      font-size: 15px;
      font-weight: 700;
      color: #0F172A;
      margin-bottom: 4px;
    }
    .meta-text {
      font-size: 13px;
      color: #475569;
      line-height: 1.5;
    }
    .items-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 25px;
    }
    .items-table th {
      background: #F1F5F9;
      color: #334155;
      font-weight: 700;
      font-size: 12px;
      text-transform: uppercase;
      padding: 10px 12px;
      text-align: left;
      border-bottom: 1px solid #CBD5E1;
    }
    .items-table td {
      padding: 12px;
      font-size: 13px;
      border-bottom: 1px solid #E2E8F0;
      color: #1E293B;
    }
    .summary-table {
      width: 320px;
      margin-left: auto;
      border-collapse: collapse;
      margin-bottom: 30px;
    }
    .summary-table td {
      padding: 8px 12px;
      font-size: 13px;
    }
    .summary-label {
      color: #64748B;
      text-align: right;
    }
    .summary-value {
      font-weight: 600;
      text-align: right;
      color: #0F172A;
    }
    .grand-total-row td {
      border-top: 2px solid #0F172A;
      border-bottom: 2px solid #0F172A;
      font-size: 16px;
      font-weight: 800;
      color: #2563EB;
      padding: 12px;
    }
    .status-stamp {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      background: #DCFCE7;
      color: #15803D;
      border: 1px solid #86EFAC;
    }
    .footer-note {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px dashed #CBD5E1;
      font-size: 11px;
      color: #64748B;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .seal-box {
      text-align: center;
      border: 1px dashed #94A3B8;
      border-radius: 8px;
      padding: 8px 16px;
      font-size: 10px;
      color: #64748B;
    }
    @media print {
      body {
        background: #FFFFFF;
        padding: 0;
      }
      .action-bar {
        display: none !important;
      }
      .invoice-wrapper {
        border: none;
        box-shadow: none;
        padding: 0;
        max-width: 100%;
      }
      @page {
        size: A4 portrait;
        margin: 15mm;
      }
    }
  </style>
</head>
<body>

  <div class="action-bar">
    <div>
      <strong style="color: #2563EB; font-size: 15px;">XeroxHub Tax Invoice</strong>
      <span style="color: #64748B; font-size: 13px; margin-left: 10px;">${order.id}</span>
    </div>
    <div style="display: flex; gap: 10px;">
      <button onclick="window.print()" class="btn btn-primary">
        🖨️ Download / Save as PDF
      </button>
      <button onclick="window.close()" class="btn btn-secondary">
        ✕ Close
      </button>
    </div>
  </div>

  <div class="invoice-wrapper">
    <table class="header-table">
      <tr>
        <td style="vertical-align: top;">
          <div class="brand-title">Xerox<span>Hub</span></div>
          <div class="company-details">
            <strong>XeroxHub Digital Xerox & Printing Solutions</strong><br>
            Shop No. 4, Ground Floor, Commercial Complex, College Road<br>
            Chennai, Tamil Nadu – 600025, India<br>
            GSTIN: 33AAAAX1234F1Z5 &bull; Phone: +91 98765 43210
          </div>
        </td>
        <td style="vertical-align: top;" class="invoice-badge">
          <div class="badge-title">TAX INVOICE</div>
          <div class="badge-id">Ref: ${order.id}</div>
          <div class="badge-date">Date: ${invoiceDate} &bull; ${invoiceTime}</div>
          <div style="margin-top: 8px;">
            <span class="status-stamp">STATUS: ${order.status.toUpperCase()}</span>
          </div>
        </td>
      </tr>
    </table>

    <div class="meta-grid">
      <div>
        <div class="meta-box-title">Billed To (Customer Details)</div>
        <div class="meta-name">${escapeHtml(order.customerName)}</div>
        <div class="meta-text">
          Phone: ${escapeHtml(order.customerPhone)}<br>
          Email: ${escapeHtml(order.customerEmail || 'N/A')}
        </div>
      </div>
      <div>
        <div class="meta-box-title">Fulfillment & Delivery Details</div>
        <div class="meta-name">
          ${order.deliveryType === 'home_delivery' ? 'Doorstep Home Delivery' : 'Store Counter Pickup'}
        </div>
        <div class="meta-text">
          ${order.deliveryType === 'home_delivery' 
            ? `${escapeHtml(order.address || '')}, ${escapeHtml(order.city || '')} - ${escapeHtml(order.pincode || '')}` 
            : 'Counter Pickup: XeroxHub Station #1'}
          ${order.instructions ? `<br><em>Note: ${escapeHtml(order.instructions)}</em>` : ''}
        </div>
      </div>
    </div>

    <table class="items-table">
      <thead>
        <tr>
          <th style="width: 40px;">#</th>
          <th>Description of Service & Specs</th>
          <th style="text-align: center;">Size</th>
          <th style="text-align: center;">Sides</th>
          <th style="text-align: center;">Pages</th>
          <th style="text-align: center;">Copies</th>
          <th style="text-align: right;">Amount (₹)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>1</td>
          <td>
            <strong>${escapeHtml(order.service)}</strong>
            <div style="font-size: 11px; color: #64748B; margin-top: 2px;">
              File: ${escapeHtml(order.fileName)} &bull; Print: ${order.printType === 'color' ? 'Full Color CMYK' : 'Monochrome Laser (B&W)'}
            </div>
          </td>
          <td style="text-align: center;">${order.paperSize || 'A4'}</td>
          <td style="text-align: center;">${order.sides === 'double' ? 'Double' : 'Single'}</td>
          <td style="text-align: center;">${order.pageCount || 1}</td>
          <td style="text-align: center;">${order.copies || 1}</td>
          <td style="text-align: right; font-weight: 600;">₹ ${printCost.toFixed(2)}</td>
        </tr>
        ${order.deliveryType === 'home_delivery' ? `
        <tr>
          <td>2</td>
          <td colspan="5">
            <strong>Doorstep Express Delivery</strong>
            <div style="font-size: 11px; color: #64748B;">Protective waterproof packaging</div>
          </td>
          <td style="text-align: right; font-weight: 600;">₹ 40.00</td>
        </tr>
        ` : ''}
      </tbody>
    </table>

    <table class="summary-table">
      <tr>
        <td class="summary-label">Taxable Subtotal:</td>
        <td class="summary-value">₹ ${taxableValue}</td>
      </tr>
      <tr>
        <td class="summary-label">CGST (9%):</td>
        <td class="summary-value">₹ ${halfGst}</td>
      </tr>
      <tr>
        <td class="summary-label">SGST (9%):</td>
        <td class="summary-value">₹ ${halfGst}</td>
      </tr>
      <tr class="grand-total-row">
        <td class="summary-label" style="color: #0F172A;">Grand Total (₹):</td>
        <td class="summary-value" style="color: #2563EB;">₹ ${total.toFixed(2)}</td>
      </tr>
    </table>

    <div class="footer-note">
      <div>
        <strong>Terms & Conditions:</strong><br>
        1. All sales are final once printed.<br>
        2. Please verify document quality and page counts upon delivery/collection.<br>
        3. This is a computer-generated tax invoice and requires no physical signature.
      </div>
      <div class="seal-box">
        <strong style="color: #2563EB;">XeroxHub Digital Services</strong><br>
        Authorized Official Seal<br>
        <em>Verified Digitally</em>
      </div>
    </div>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 350);
    };
  <\/script>
</body>
</html>
  `;

  const printWindow = window.open('', '_blank', 'width=880,height=900');
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(invoiceHtml);
    printWindow.document.close();
    showToast('Invoice bill generated! Click Save as PDF in the print dialog.', 'success');
  } else {
    showToast('Please allow popups to download/print the invoice bill.', 'warning');
  }
};

// Universal HTML Escape helper attached safely to window
window.escapeHtml = function(str) {
  if (!str) return '';
  return String(str).replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
};

// ==========================================================================
// Scroll-Triggered Reveal Animations (Intersection Observer)
// ==========================================================================
function initScrollAnimations() {
  const animatedElements = document.querySelectorAll('.animate-on-scroll');
  if (animatedElements.length === 0) return;

  if ('IntersectionObserver' in window) {
    const observerOptions = {
      root: null,
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.12
    };

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          obs.unobserve(entry.target);
        }
      });
    }, observerOptions);

    animatedElements.forEach(el => observer.observe(el));
  } else {
    // Fallback for browsers without IntersectionObserver
    animatedElements.forEach(el => el.classList.add('revealed'));
  }
}

// ==========================================================================
// Animated Statistic Number Counters (Count-up easing)
// ==========================================================================
function initNumberCounters() {
  const counterElements = document.querySelectorAll('[data-counter]');
  if (counterElements.length === 0) return;

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-counter'), 10);
    if (isNaN(target)) return;

    const prefix = el.getAttribute('data-prefix') || '';
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1800; // ms
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentVal = Math.floor(easeOut * target);

      // Format with locale commas if >= 1000
      const formatted = currentVal >= 1000 ? currentVal.toLocaleString('en-IN') : currentVal;
      el.textContent = `${prefix}${formatted}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        const finalFormatted = target >= 1000 ? target.toLocaleString('en-IN') : target;
        el.textContent = `${prefix}${finalFormatted}${suffix}`;
      }
    }

    requestAnimationFrame(update);
  }

  if ('IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });

    counterElements.forEach(el => counterObserver.observe(el));
  } else {
    counterElements.forEach(el => animateCounter(el));
  }
}

// ==========================================================================
// Floating Back-to-Top Button
// ==========================================================================
function initBackToTop() {
  let backToTopBtn = document.getElementById('backToTopBtn');
  if (!backToTopBtn) {
    backToTopBtn = document.createElement('button');
    backToTopBtn.id = 'backToTopBtn';
    backToTopBtn.className = 'back-to-top-btn';
    backToTopBtn.setAttribute('aria-label', 'Back to top of page');
    backToTopBtn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
    document.body.appendChild(backToTopBtn);
  }

  window.addEventListener('scroll', () => {
    if (window.scrollY > 350) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
  });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

// ==========================================================================
// Tactile Button Click Ripple Wave Effect
// ==========================================================================
function initRippleEffect() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;

    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple-wave';

    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${e.clientY - rect.top - size / 2}px`;

    btn.appendChild(ripple);

    setTimeout(() => {
      if (ripple.parentNode) {
        ripple.parentNode.removeChild(ripple);
      }
    }, 600);
  });
}

// Document Ready Initialization
document.addEventListener('DOMContentLoaded', () => {
  initDemoOrders();
  setupNavigation();
  setupHeroCanvas();
  initScrollAnimations();
  initNumberCounters();
  initBackToTop();
  initRippleEffect();
});

