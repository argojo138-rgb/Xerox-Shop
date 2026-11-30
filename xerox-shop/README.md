# XeroxHub – Digital Xerox & Printing Services

A complete, modern, professional, and responsive web application for commercial photocopy, laser printing, high-resolution scanning, lamination, and document binding services.

Built exclusively with **HTML5**, **CSS3 (Vanilla)**, and **Vanilla JavaScript** without external UI frameworks like React, Vue, Angular, or Bootstrap.

---

## 🌟 Key Features

### 1. Landing Page (`index.html`)
- **Full-Screen Xerox Machine Hero Background**: High-resolution commercial digital Xerox press backdrop with high-contrast gradient overlay for optimal readability.
- **Dynamic Micro-Particles & Floating Documents**: Vanilla JS HTML5 canvas particle system creating subtle upward drifting paper and glowing document shapes.
- **Live Status Strip**: Open Today indicator, 15-minute turnaround badge, and 1200 DPI laser output confirmation.
- **8 Core Interactive Service Cards**:
  - Xerox / Photocopy (`fa-copy`)
  - Document Printing (`fa-print`)
  - Document Scanning (`fa-file-image`)
  - Color Printing (`fa-palette`)
  - Photo Printing (`fa-image`)
  - Lamination (`fa-id-card`)
  - Spiral Binding (`fa-book`)
  - Document Upload (`fa-cloud-arrow-up`)
- Direct order deep-linking: clicking any service seamlessly redirects to `order.html` with pre-selected options.
- **How It Works**: 3-step visualization (Upload Files &rarr; Choose Options &rarr; Collect or Deliver).

### 2. Services Catalog (`services.html`)
- Comprehensive 12-service grid including Academic Thesis Printing, Executive Resume Printing, Non-smudge Certificates, and PVC ID Card Printing.
- Individual turnaround times, starting rates, and direct "Order Service" call-to-actions.

### 3. Interactive Order Wizard & Live Price Calculator (`order.html`)
- **Drag-and-Drop File Upload System**:
  - Supports PDF, DOC, DOCX, JPG, PNG, PPT, PPTX (max 50MB).
  - Simulated upload progress animation with real-time percentage bar.
  - File information card displaying filename, formatted file size, and remove button.
- **Printing & Finishing Customization**:
  - Print Mode: Black & White vs. Color
  - Paper Sizes: A4, A3, A5, Legal, Letter
  - Number of Copies & Sets
  - Sides: Single Sided vs. Double Sided
  - Page Selection: All Pages vs. Custom Page Ranges (e.g. `1-5, 8, 10-12`) with automatic page count extraction.
  - Finishing Add-ons: Thermal Lamination, Spiral Binding with transparent protective covers.
- **Real-Time Dynamic Price Calculator**:
  - Live cost recalculation on every input change.
  - Configurable pricing matrix in JavaScript:
    - B&W Single side: ₹2.00 / page
    - B&W Double side: ₹3.00 / sheet
    - Color Single side: ₹10.00 / page
    - Color Double side: ₹15.00 / sheet
    - Paper size multipliers (A4 1.0x, A3 1.8x, A5 0.8x, Legal 1.25x)
    - Thermal lamination: ₹20 (A4), ₹30 (A3)
    - Spiral binding: ₹30
    - Flat Home Delivery fee: ₹40
- **Customer & Fulfillment Form**:
  - Customer Name, Phone, Email, and Special Instructions.
  - Interactive radio toggle between **Shop Pickup (Free)** and **Home Delivery (+₹40)**.
  - Conditional address fields (Street Address, City, Pincode) with validation.
- **Order Confirmation Modal**:
  - Generates unique Order ID format: `XRH-YYYYMMDD-XXX` (e.g., `XRH-20260909-001`).
  - Order breakdown summary with direct "Track Order Live" navigation.

### 4. Real-Time Order Tracking Timeline (`track-order.html`)
- Search by unique Order ID with quick demo order pills for 1-click testing.
- **5-Stage Animated Tracking Timeline**:
  1. *Order Received* (✓)
  2. *Document Processing* (✓)
  3. *Printing* (●)
  4. *Ready for Pickup / Out for Delivery* (○)
  5. *Completed* (○)
- Complete invoice details view with printable receipt generator (`window.print()`).

### 5. Admin Management Dashboard (`admin.html`)
- **Authentication & Secure Portal**: Access `admin.html` with credential verification (`admin` / `admin123`). Secure session management with one-click Logout that locks the portal and redirects to the home page.
- **Executive KPI Metrics**:
  - Total Orders
  - Pending Orders
  - In Printing Queue
  - Completed Orders
  - Today's Revenue Calculation
- **Interactive Orders Table**:
  - Instant search across Order IDs, Customer Names, Phone Numbers, and Services.
  - Status filter buttons: All, Pending, Processing, Printing, Ready, Completed, Cancelled.
  - Sort by Newest, Oldest, or Highest Order Value.
  - **Inline Status Updater**: Select dropdown to change status instantaneously in `localStorage` with toast notifications.
  - **Order Details Modal**: Inspect full customer information, uploaded file metadata, paper specifications, and delivery address.
  - **Delete Order**: Remove orders with confirmation protection.
  - **Reset / Seed Demo Orders**: 1-click button to re-populate fresh demo data for demonstration.

### 6. Company Profile & Contact Pages
- `about.html`: Shop background, core pillars (Fast Service, High Quality, Affordable, Support), machinery specifications, and customer milestones.
- `contact.html`: Contact coordinates, business hours schedule, interactive inquiry form with regex validation, and collapsible FAQ accordion.

---

## 📁 File Structure

```text
xerox-shop/
├── index.html              # Homepage with hero, background, services, & quick flow
├── services.html           # 12 detailed printing & binding service offerings
├── order.html              # Interactive order wizard, drag-and-drop, and live price calculator
├── track-order.html        # Order tracking search with animated multi-stage timeline
├── about.html              # About XeroxHub, machinery capabilities, and statistics
├── contact.html            # Shop address, operating hours, contact form & FAQ accordion
├── admin.html              # Admin login and complete order management dashboard
│
├── css/
│   ├── style.css           # Core styling, glassmorphism, design tokens, modals, toasts
│   ├── responsive.css      # Fluid layouts, hamburger menu, mobile navigation drawer
│   └── admin.css           # Admin dashboard, metric stat cards, tables, status badges
│
├── js/
│   ├── main.js             # Navigation, hero canvas particles, toast notification system, demo seeder
│   ├── order.js            # Pricing calculator engine, page parser, drag-and-drop simulator
│   ├── tracking.js         # Order search, timeline state visualizer, printable invoice
│   └── admin.js            # Admin authentication, metric stats, table search/filter/sort, status updater
│
├── assets/
│   ├── images/
│   │   ├── xerox-machine.jpg # Photorealistic Xerox hero machine background
│   │   ├── printing.jpg      # Production color laser printing detail
│   │   └── scanning.jpg      # High-resolution document scanning station
│   └── icons/
│
└── README.md
```

---

## 🚀 How to Run Locally

1. Simply open `index.html` directly in any modern web browser (Google Chrome, Microsoft Edge, Firefox, Safari):
   ```bash
   # Or using a lightweight local web server:
   npx serve .
   ```
2. **Admin Portal**:
   - Access `admin.html` from the navigation bar. Log in using `admin` / `admin123` to manage orders, update statuses, and view live revenues. Log out anytime to lock the session.
3. **Data Persistence**:
   - All customer orders and administrative status changes persist automatically in the browser's `localStorage` under the key `xerox_orders`.
