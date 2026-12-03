# Motobond Industries — Automotive Tape Inventory Management System

A full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** corporate web platform and roll-level inventory management system engineered for **Motobond Industries**, a B2B supplier of industrial adhesive tapes to Tier 1 and Tier 2 automotive manufacturers.

---

## Table of Contents

1. [Problem Statement & Business Rules](#1-problem-statement--business-rules)
2. [Technology Stack](#2-technology-stack)
3. [System Architecture](#3-system-architecture)
4. [Application Sections & Features](#4-application-sections--features)
5. [Database Schema Design](#5-database-schema-design)
6. [Project Folder Structure](#6-project-folder-structure)
7. [Prerequisites & Environment Variables](#7-prerequisites--environment-variables)
8. [Step-by-Step Setup & Running Guide](#8-step-by-step-setup--running-guide)
9. [Complete REST API Reference](#9-complete-rest-api-reference)
10. [SEO & Performance Implementation](#10-seo--performance-implementation)
11. [Build, Lint & Troubleshooting](#11-build-lint--troubleshooting)
12. [Related Documentation](#12-related-documentation)

---

## 1. Problem Statement & Business Rules

Motobond Industries procures **200+ varieties of industrial adhesive tapes** in roll form from multiple vendors and supplies them to Tier 1 and Tier 2 automotive OEMs for branding, stickering, wire harnessing, EV thermal shielding, NVH gasketing, and paint masking.

In real warehouse operations, employees frequently cut **partial lengths** from larger rolls (for example, cutting `35 m` from a `100 m` roll) and return the remaining `65 m` roll back to the shelf for future orders. Standard quantity-only inventory tools cannot track partial roll lengths accurately.

### Enforced Inventory Business Rules
- **Dual Tracking**: Tracks both **number of available rolls** and **total available length in metres** per product.
- **Unique Roll Identification**: Every physical roll has a unique `rollId` (e.g., `RL-DAF-001-0001`).
- **Individual Roll Length Tracking**: Each roll tracks its `originalLength` and current `remainingLength`.
- **Multi-Vendor Sourcing**: The same product SKU can be purchased from multiple different vendors; vendor identity is stored per roll and per receipt transaction.
- **Immediate Stock Updates**: Every receipt, cut, or damage adjustment updates MongoDB immediately.
- **Over-Cut Prevention**: Both frontend and backend reject any cut exceeding a roll's `remainingLength` (HTTP `400`). When `remainingLength` reaches `0`, the roll automatically transitions to `Depleted`.
- **Full Audit Trail**: All stock receipts (`RECEIPT`), cuts (`CUT`), and adjustments (`ADJUSTMENT`) are recorded in `StockTransaction`.
- **Damaged / Unusable Exclusion**: Rolls marked `Damaged` or `Unusable` are immediately excluded from available roll counts, available metres, inventory valuation, and cutting selection.

---

## 2. Technology Stack

| Layer | Technology | Version / Purpose |
| :--- | :--- | :--- |
| **Frontend** | React + Vite | React `^19.3.1`, Vite `^8.4.0`, History API client router, custom CSS B2B design system |
| **Backend** | Node.js + Express.js | Express `^5.3.0`, CORS `^2.8.6`, Dotenv `^18.0.10` |
| **Database** | MongoDB + Mongoose | Mongoose `^9.13.1`, aggregation pipelines for roll counts, valuation & vendor stats |
| **Tooling** | ESLint | `eslint ^10.15.0` with `eslint-plugin-react-hooks` & `eslint-plugin-react-refresh` |

---

## 3. System Architecture

```text
+-------------------------------------------------------------------+
|                   React Frontend (Port 5173)                      |
|  - Landing Page (/)                                               |
|  - Employee Portal (/employee)                                    |
|  - Admin Portal (/admin)                                          |
|  - API Client: frontend/src/utils/api.js                          |
+-------------------------------+-----------------------------------+
                                | HTTP / JSON (CORS enabled)
                                v
+-------------------------------------------------------------------+
|                 Express.js API Server (Port 5000)                 |
|  - /api/products       - /api/rolls       - /api/vendors          |
|  - /api/transactions   - /api/dashboard   - /api/enquiries        |
+-------------------------------+-----------------------------------+
                                | Mongoose ODM
                                v
+-------------------------------------------------------------------+
|             MongoDB Database (motobond_inventory)                 |
|  Collections: products, rolls, vendors, stocktransactions,        |
|               enquiries                                           |
+-------------------------------------------------------------------+
```

---

## 4. Application Sections & Features

Both the **Employee Portal** and **Admin Portal** have separate entry points in the top navigation bar and are directly accessible without login credentials for seamless evaluation.

### A. Company Landing Page (`/`)
- Corporate introduction and B2B positioning for **Motobond Industries**.
- Live **Products & Tape Categories** explorer backed by MongoDB (`/api/products` and `/api/products/categories`) with search and category pills across 10 tape families.
- **Industries Served** (OEM Exterior Trim, Wire Harness, EV Battery Shielding, Interior NVH, Paint Masking, Component Protection).
- **Company Capabilities** (200+ SKUs, Roll-Level Traceability, Precision Slitting, JIT Supply).
- **Interactive Contact & B2B Enquiry Form** submitting directly to `POST /api/enquiries`.
- Professional sticky navigation bar and corporate footer.

### B. Employee Portal (`/employee`)
1. **Inventory View**: Search 200+ active tape products by name, SKU, or brand; filter by category or low-stock status; paginate results; click **View Rolls** to inspect individual rolls, remaining lengths, vendor, rack location, and mark damaged/unusable rolls.
2. **Add New Stock**: Searchable product selector, number of rolls received, length per roll (defaults to product standard length), vendor selection, purchase price, invoice/PO number, batch number, and rack location. Auto-generates unique `rollId`s and logs a `RECEIPT` transaction.
3. **Tape Cutting / Stock Reduction**: Select a product and an available roll, enter required cut length in metres, preview live remaining length, prevent over-cutting beyond available length, immediately update the roll on the shelf, and log a `CUT` transaction.
4. **Stock History**: Searchable and filterable log of all `RECEIPT`, `CUT`, and `ADJUSTMENT` transactions with date/time, product, SKU, roll IDs, length delta, and references.

### C. Admin Portal (`/admin`)
Includes all Employee Portal inventory capabilities plus:
1. **Executive Dashboard**:
   - Total active products (and deactivated count)
   - Total available rolls (excluding depleted/damaged/unusable)
   - Total available inventory in metres
   - Total inventory value (₹ prorated by each roll's remaining length)
   - Low-stock products alert list with one-click **Restock**
   - Recent stock movements feed and inventory breakdown by tape category
2. **Product Management**: Add, edit, and deactivate/reactivate products (Name, SKU, Category, Width, Thickness, Brand, Standard Roll Length, Purchase Price, Selling Price, Minimum Stock Level, Application).
3. **Vendor Management**: Add and edit vendors with contact details (contact person, phone, email, address, city, GST number), view products supplied per vendor, and inspect vendor-wise purchase history.
4. **Low-Stock Alerts**: Dedicated view showing products below their minimum roll threshold, inline minimum-stock editing, and one-click restock launch.

---

## 5. Database Schema Design

- **`Product`** (`backend/models/Product.js`): `name`, `sku` (unique), `category`, `width` (mm), `thickness` (mm), `brand`, `standardRollLength` (m), `purchasePrice`, `sellingPrice`, `minStockLevel`, `application`, `description`, `isActive` (boolean), timestamps.
- **`Vendor`** (`backend/models/Vendor.js`): `name`, `code` (unique), `contactPerson`, `phone`, `email`, `address`, `city`, `gstNumber`, `notes`, `isActive`, timestamps.
- **`Roll`** (`backend/models/Roll.js`): `product` (ObjectId ref `Product`), `vendor` (ObjectId ref `Vendor`), `rollId` (unique), `originalLength`, `remainingLength`, `purchasePrice`, `batchNumber`, `invoiceNumber`, `location`, `status` (`Available` | `Depleted` | `Damaged` | `Unusable`), `damageReason`, `receivedAt`, timestamps.
- **`StockTransaction`** (`backend/models/StockTransaction.js`): `type` (`RECEIPT` | `CUT` | `ADJUSTMENT`), `product`, `roll`, `rolls[]`, `rollIds[]`, `vendor`, `quantityRolls`, `lengthDelta`, `lengthBefore`, `lengthAfter`, `unitPrice`, `totalAmount`, `invoiceNumber`, `jobReference`, `performedBy`, `reason`, timestamps.
- **`Enquiry`** (`backend/models/Enquiry.js`): `companyName`, `contactName`, `email`, `phone`, `tapeCategory`, `message`, `status` (`New` | `Contacted` | `Closed`), timestamps.

---

## 6. Project Folder Structure

```text
Inventory-Management-System/
├── backend/
│   ├── models/
│   │   ├── Enquiry.js
│   │   ├── Product.js
│   │   ├── Roll.js
│   │   ├── StockTransaction.js
│   │   └── Vendor.js
│   ├── routes/
│   │   ├── dashboardRoutes.js
│   │   ├── enquiryRoutes.js
│   │   ├── productRoutes.js
│   │   ├── rollRoutes.js
│   │   ├── transactionRoutes.js
│   │   └── vendorRoutes.js
│   ├── .env.example
│   ├── package.json
│   ├── railway.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── public/
│   │   ├── _redirects
│   │   ├── favicon.svg
│   │   ├── icons.svg
│   │   ├── robots.txt
│   │   └── sitemap.xml
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   ├── LowStockAlerts.jsx
│   │   │   │   ├── ProductManagement.jsx
│   │   │   │   └── VendorManagement.jsx
│   │   │   ├── inventory/
│   │   │   │   ├── AddStockForm.jsx
│   │   │   │   ├── CutTapeForm.jsx
│   │   │   │   ├── InventoryView.jsx
│   │   │   │   └── StockHistoryView.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Icons.jsx
│   │   │   └── Navbar.jsx
│   │   ├── pages/
│   │   │   ├── AdminPortal.jsx
│   │   │   ├── EmployeePortal.jsx
│   │   │   └── LandingPage.jsx
│   │   ├── utils/
│   │   │   ├── api.js
│   │   │   ├── router.jsx
│   │   │   └── routerContext.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
├── AI_DOCUMENTATION.md
├── Inventory Mgmt PRD.pdf
├── netlify.toml
├── PRESENTATION_SCRIPT.md
├── README.md
├── STUDY_GUIDE.md
└── start-project.bat
```

---

## 7. Prerequisites & Environment Variables

### Prerequisites
- **Node.js** v18 or higher (`node -v`)
- **npm** v9 or higher (`npm -v`)
- **MongoDB Community Server** running locally on port `27017` (or a MongoDB Atlas URI)

### Optional Environment Variables
See `backend/.env.example` and create `backend/.env` if you want to override defaults:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/motobond_inventory
CORS_ORIGINS=http://localhost:5173
```

Create `frontend/.env` if pointing the frontend to a deployed API:
```env
VITE_API_URL=http://localhost:5000/api
```

### Cloud Deployment (MongoDB Atlas + Railway + Netlify)
- **Database**: MongoDB Atlas (`Cluster0`, database `motobond_inventory`), with Network Access (`0.0.0.0/0`) enabled for cloud hosts.
- **Backend (Railway)**: Root Directory `/backend`, configured via `backend/railway.json`, with `MONGO_URI` and `CORS_ORIGINS` (`https://inventory-management-aarthi.netlify.app`). Live health check: `/api/health`.
- **Frontend (Netlify)**: Configured via `netlify.toml` (`base = "frontend"`, `command = "npm run build"`, `publish = "dist"`, plus SPA fallback `/* -> /index.html 200` and `frontend/public/_redirects`), with `VITE_API_URL` set to `https://<your-railway-domain>/api`.

---

## 8. Step-by-Step Setup & Running Guide

### Step 1: Install Backend & Frontend Dependencies
```bash
cd backend
npm install

cd ../frontend
npm install
```

### Step 2: Seed the Database with Sample Data
Ensure MongoDB is running, then run:
```bash
cd backend
npm run seed
```
This clears existing collections and seeds:
- **8 vendors** (multi-city automotive tape suppliers)
- **210 tape products** across **10 categories** (207 active, 3 deactivated for demo)
- **1,404 individual rolls** (with unique Roll IDs, partially cut rolls, depleted rolls, damaged rolls, and low-stock items)
- **325 historical stock transactions**
- **2 sample B2B enquiries**

### Step 3: Start Backend and Frontend

**Option A — One-Click Windows Launcher**
Double-click or run from the project root:
```bat
start-project.bat
```
This opens two terminals (`node server.js` in `backend/` and `npm run dev` in `frontend/`) and launches `http://localhost:5173/`.

**Option B — Manual Terminals**
```bash
# Terminal 1: Start Express API (http://localhost:5000)
cd backend
npm start

# Terminal 2: Start React Vite Dev Server (http://localhost:5173)
cd frontend
npm run dev
```

### Step 4: Access the Application
- **Company Landing Page**: `http://localhost:5173/`
- **Employee Portal**: `http://localhost:5173/employee`
- **Admin Portal**: `http://localhost:5173/admin`

---

## 9. Complete REST API Reference

Base URL: `http://localhost:5000/api`

### Health & Dashboard
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns `{ ok: true, dbState, timestamp }` (`dbState: 1` means connected) |
| `GET` | `/api/dashboard` | Returns active products count, total available rolls, total metres, total inventory value, low-stock products, category summary, and recent movements |

### Products
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/products` | Supports `search`, `category`, `includeInactive`, `lowStockOnly`, `page`, `limit`, `all=true`. Enriches each product with `availableRolls`, `totalAvailableLength`, `inventoryValue`, `isLowStock`. |
| `GET` | `/api/products/categories` | Returns distinct active tape categories with SKU counts |
| `GET` | `/api/products/:id` | Returns single product details, all individual rolls, and last 20 transactions |
| `POST` | `/api/products` | Creates a new product (enforces unique `sku`) |
| `PUT` | `/api/products/:id` | Updates product details & minimum stock level |
| `PATCH` | `/api/products/:id/status` | Body `{ isActive: boolean }` — activates or deactivates a product |

### Rolls & Stock Operations
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/rolls` | Filter rolls by `productId`, `status`, `vendorId`, `search` |
| `POST` | `/api/rolls/receive` | Adds `quantity` new rolls (`lengthPerRoll` each) from `vendorId`, generates unique `rollId`s, and logs a `RECEIPT` transaction |
| `POST` | `/api/rolls/cut` | Cuts `cutLength` from a roll (`rollId`), rejects if `cutLength > remainingLength`, marks `Depleted` at `0m`, and logs a `CUT` transaction |
| `PATCH` | `/api/rolls/:id/adjust` | Body `{ action: "DAMAGED" \| "UNUSABLE" \| "ADJUST_LENGTH", reason, newLength }` — excludes damaged/unusable rolls and logs `ADJUSTMENT` |

**Example `POST /api/rolls/cut` Request Body:**
```json
{
  "rollId": "<roll_object_id>",
  "cutLength": 35,
  "jobReference": "WO-TIER1-482",
  "performedBy": "Ramesh K.",
  "notes": "Door molding line cut"
}
```

### Vendors, Transactions & Enquiries
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/vendors` | Lists vendors with `totalOrders`, `totalRollsPurchased`, `totalLengthPurchased`, `totalSpend`, and `productsSuppliedCount` |
| `GET` | `/api/vendors/:id` | Returns vendor info, `productBreakdown`, and chronological `purchaseHistory` |
| `POST` | `/api/vendors` | Creates a new vendor (enforces unique `code`) |
| `PUT` | `/api/vendors/:id` | Updates vendor contact info |
| `GET` | `/api/transactions` | Filterable stock history (`type`, `productId`, `vendorId`, `search`, `page`, `limit`) |
| `GET` / `POST` / `PATCH` | `/api/enquiries` | Retrieve, submit, and update status of B2B landing page enquiries |

---

## 10. SEO & Performance Implementation

- **SEO-Friendly Routes**: `/`, `/employee`, `/admin` managed cleanly via browser History API (`frontend/src/utils/router.jsx`) with automatic per-route `document.title` updates.
- **Metadata**: Meta description, keywords, robots, canonical URL, Open Graph (`og:*`), and Twitter Card tags in `frontend/index.html`.
- **Search Engine Files**: `frontend/public/robots.txt` and `frontend/public/sitemap.xml`.
- **Analytics & Search Console**: Google Analytics (`gtag.js`) snippet and `<meta name="google-site-verification" ... />` included in `frontend/index.html`.
- **Performance**: Zero heavy icon/UI framework dependencies; crisp inline SVGs (`Icons.jsx`), paginated tables for 200+ SKUs, and debounced searches.

---

## 11. Build, Lint & Troubleshooting

### Verify Production Build & Lint
```bash
cd frontend
npm run build
npm run lint
```

### Common Troubleshooting
1. **Backend does not connect to MongoDB (`MongoDB Connection Error`)**:
   - Ensure MongoDB service is running locally on `127.0.0.1:27017` or set `MONGO_URI` in `backend/.env`.
2. **Empty Product Catalog on Frontend**:
   - Run `cd backend && npm run seed` to populate the 210 sample products, vendors, rolls, and transactions.
3. **Port 5000 Already in Use**:
   - Close any previous backend terminal or set `PORT=5001` in `backend/.env` and `VITE_API_URL=http://localhost:5001/api` in `frontend/.env`.

---

## 12. Related Documentation

- **[STUDY_GUIDE.md](./STUDY_GUIDE.md)** — Easy-English, file-by-file and line-by-line explanation of the entire codebase.
- **[PRESENTATION_SCRIPT.md](./PRESENTATION_SCRIPT.md)** — Ready-to-speak walkthrough script for presenting the project live.
- **[AI_DOCUMENTATION.md](./AI_DOCUMENTATION.md)** — Summary of AI tools and prompts used during development.
