# Easy-English Study Guide — File-by-File & Line-by-Line Explanation

Welcome! This guide explains **every single file** in the **Motobond Industries Inventory Management System** using **simple, everyday English**.

---

## Big Picture (How Everything Works in 60 Seconds)

Think of this project like a restaurant:
1. **Frontend (`frontend/`)** is the **Dining Area & Menu** — what the user sees in the browser (`React` pages, buttons, forms, tables).
2. **Backend (`backend/`)** is the **Kitchen & Waiter** — `Express.js` listens for requests from the browser (like "show me all products" or "cut 35 metres from this roll"), checks the rules, and talks to the database.
3. **Database (`MongoDB`)** is the **Storage Room** — where all products, vendors, individual tape rolls, stock history, and enquiries are saved permanently.

---

## Part 1: Launcher & Backend Setup Files

### 1. `start-project.bat` (Line-by-Line)
This Windows batch file starts both servers with one double-click.
- **Line 2 (`@echo off`)**: Hides messy command prompts while running.
- **Line 3 (`echo Starting Motobond Inventory System...`)**: Prints a friendly message.
- **Line 5 (`cd /d "%~dp0"`)**: Moves into the folder where `start-project.bat` is saved.
- **Line 7 (`start "Motobond Backend" cmd /k "cd /d ""%~dp0backend"" && node server.js"`)**: Opens a new terminal window, goes into `backend/`, and runs `node server.js`.
- **Line 9 (`timeout /t 3 /nobreak >nul`)**: Waits 3 seconds so the backend starts first.
- **Line 11 (`start "Motobond Frontend" cmd /k "cd /d ""%~dp0frontend"" && npm run dev"`)**: Opens a second terminal window, goes into `frontend/`, and starts Vite (`npm run dev`).
- **Line 13 (`timeout /t 5 /nobreak >nul`)**: Waits 5 seconds for Vite to be ready.
- **Line 15 (`start http://localhost:5173/`)**: Opens the website automatically in your browser.
- **Line 17 (`echo Motobond Inventory System Started!`)**: Prints a completion message.

---

### 2. `backend/package.json` (Line-by-Line)
This file tells Node.js what packages and commands our backend uses.
- **Lines 2–4**: Project name (`"backend"`), version (`"1.0.0"`), and description.
- **Line 5 (`"main": "server.js"`)**: Tells Node that `server.js` is the main entry file (earlier it pointed to a missing `index.js`, which we fixed).
- **Lines 6–11 (`"scripts"`)**:
  - `"start": "node server.js"` -> Lets you run `npm start` to launch the server.
  - `"dev": "node --watch server.js"` -> Automatically restarts the server whenever you save a backend file.
  - `"seed": "node seed.js"` -> Runs `seed.js` when you type `npm run seed`.
- **Line 15 (`"type": "commonjs"`)**: Means the backend uses `require(...)` and `module.exports`.
- **Lines 16–21 (`"dependencies"`)**:
  - `cors`: Lets our frontend (`localhost:5173`) talk to our backend (`localhost:5000`).
  - `dotenv`: Reads secret/config values from `.env` if present.
  - `express`: Builds the REST API server.
  - `mongoose`: Connects Node.js to MongoDB cleanly using schemas.

---

### 3. `backend/server.js` (Line-by-Line)
This is the heart of the backend API server.
- **Line 1 (`require("dotenv").config()`)**: Loads environment variables from `.env` (if any).
- **Lines 2–4**: Imports `express` (web server), `cors` (cross-origin access), and `mongoose` (MongoDB).
- **Lines 6–11**: Imports our 6 route files (`productRoutes`, `rollRoutes`, `vendorRoutes`, `transactionRoutes`, `dashboardRoutes`, `enquiryRoutes`).
- **Line 13 (`const app = express()`)**: Creates the Express app.
- **Lines 15–16**:
  - `app.use(cors())`: Allows frontend requests from another port (`5173`).
  - `app.use(express.json())`: Lets Express read JSON data sent inside `POST`/`PUT`/`PATCH` request bodies.
- **Lines 18–19**: Sets `MONGO_URI` (defaults to local `motobond_inventory` database) and `PORT` (defaults to `5000`).
- **Lines 21–35 (`GET /` and `GET /api/health`)**: Quick status routes so anyone (or a monitoring tool) can check if the API and database (`readyState === 1`) are alive.
- **Lines 37–42**: Connects URL prefixes to their route handlers:
  - `/api/products` -> `productRoutes`
  - `/api/rolls` -> `rollRoutes`
  - `/api/vendors` -> `vendorRoutes`
  - `/api/transactions` -> `transactionRoutes`
  - `/api/dashboard` -> `dashboardRoutes`
  - `/api/enquiries` -> `enquiryRoutes`
- **Lines 44–51**: Catch-all 404 handler (if someone visits a wrong URL) and global error handler (so the server never crashes silently).
- **Lines 53–60 (`mongoose.connect(...)`)**: Connects to MongoDB and logs success or error.
- **Lines 62–64 (`app.listen(PORT, ...)`)**: Starts listening for HTTP requests on port 5000.

---

## Part 2: Backend Database Models (`backend/models/`)

In Mongoose, a **Model** is like a blueprint/template that says what fields each document in MongoDB must have.

### 4. `backend/models/Product.js`
Stores each adhesive tape SKU (we have 210 of these!).
- `name` (String, required): Full product name.
- `sku` (String, required, unique, uppercase): Stock Keeping Unit code like `MB-DAF-001`.
- `category` (String, required): Tape family like `"Double-Sided Acrylic Foam"`.
- `width` (Number, required, min 1): Tape width in millimetres (`mm`).
- `thickness` (Number, required, min 0.01): Tape thickness in `mm`.
- `brand` (String, required): Manufacturer or brand name.
- `standardRollLength` (Number, required, min 1): Standard length of one fresh roll in metres (`m`).
- `purchasePrice` & `sellingPrice` (Numbers, min 0): Buying and selling price per roll in `₹`.
- `minStockLevel` (Number, default `5`): If available rolls fall below this number, the Admin Dashboard shows a Low-Stock Alert!
- `application` & `description` (Strings): Where the tape is used in vehicles.
- `isActive` (Boolean, default `true`): Lets Admin deactivate old products without deleting past history.
- `{ timestamps: true }`: MongoDB automatically adds `createdAt` and `updatedAt`.
- `productSchema.index(...)`: Makes text search and category filtering fast across 200+ products.

### 5. `backend/models/Vendor.js`
Stores supplier/vendor companies.
- `name`: Company name (e.g., `"Apex Industrial Tapes Pvt. Ltd."`).
- `code`: Unique short code (e.g., `"VND-APEX"`).
- `contactPerson`, `phone`, `email`: Primary contact details.
- `address`, `city`, `gstNumber`, `notes`: Extra supplier info.
- `isActive`: Whether vendor is active.

### 6. `backend/models/Roll.js`
**Most important model in the whole system!** Tracks **every physical roll on the shelf**.
- `product`: Links (`ObjectId`) to `Product`.
- `vendor`: Links (`ObjectId`) to `Vendor` (so the same product can come from multiple vendors).
- `rollId` (unique uppercase String): Unique label for that single physical roll (e.g., `RL-DAF-001-0001`).
- `originalLength` (Number): Length when the roll first arrived (e.g., `100` m).
- `remainingLength` (Number): How many metres are left right now (e.g., `65` m after a `35` m cut).
- `purchasePrice`, `batchNumber`, `invoiceNumber`, `location`: Purchase & shelf tracking details.
- `status`: Only 4 allowed values: `"Available"`, `"Depleted"` (0 m left), `"Damaged"`, or `"Unusable"`.
- `damageReason`, `receivedAt`: Audit info if a roll is damaged.

### 7. `backend/models/StockTransaction.js`
Acts like a **bank passbook / ledger** recording every movement.
- `type`: `"RECEIPT"` (stock added), `"CUT"` (tape cut), or `"ADJUSTMENT"` (marked damaged/unusable or length fixed).
- `product`, `roll`, `rolls`, `rollIds`, `vendor`: Links to the items and supplier involved.
- `quantityRolls`: Number of rolls affected.
- `lengthDelta`: Positive (`+200` m) for receipts, negative (`-35` m) for cuts/damage.
- `lengthBefore` & `lengthAfter`: Exact metre snapshot before and after a cut (e.g., `100` -> `65`).
- `unitPrice`, `totalAmount`, `invoiceNumber`, `jobReference`, `performedBy`, `reason`: Who did it, why, and for which work order/invoice.

### 8. `backend/models/Enquiry.js`
Stores messages sent by visitors from the Landing Page's **B2B Enquiry Form**.
- `companyName`, `contactName`, `email`, `phone`, `tapeCategory`, `message`, `status` (`"New"`, `"Contacted"`, `"Closed"`).

---

## Part 3: Backend API Routes & Seed Script (`backend/routes/` & `backend/seed.js`)

### 9. `backend/routes/productRoutes.js` (Block-by-Block)
- **`getRollStatsByProductIds(productIds)` helper**: Runs a MongoDB `$group` aggregation on `Roll` to count `availableRolls` (only where `status === "Available"` and `remainingLength > 0`), sum `totalAvailableLength`, count `damagedRolls` and `depletedRolls`, and compute `rollValueSum` proportionally (`(remainingLength / originalLength) * purchasePrice`).
- **`GET /api/products/categories`**: Returns every active tape category and how many SKUs are in it.
- **`GET /api/products`**: Reads query params (`search`, `category`, `includeInactive`, `lowStockOnly`, `page`, `limit`, `all`). Filters products, attaches live roll stats from `getRollStatsByProductIds`, sets `isLowStock = product.isActive && availableRolls < product.minStockLevel`, and paginates the list.
- **`GET /api/products/:id`**: Returns one product plus all its individual `Roll` records and last 20 `StockTransaction` records.
- **`POST /api/products`**: Checks required fields and ensures `sku` isn't already taken (`409` if duplicate), then saves a new product.
- **`PUT /api/products/:id`**: Updates a product (also checks duplicate SKU if SKU changed).
- **`PATCH /api/products/:id/status`**: Sets `isActive: true` or `false` to activate/deactivate a product.

### 10. `backend/routes/rollRoutes.js` (Block-by-Block)
- **`generateUniqueRollIds(sku, count)` helper**: Builds unique IDs like `RL-DAF001-XXXX-0001` for bulk receipts.
- **`GET /api/rolls`**: Lists rolls filtered by `productId`, `status`, `vendorId`, or `search`.
- **`POST /api/rolls/receive`**:
  1. Checks product exists and is active, `quantity` is 1–500, `lengthPerRoll > 0`, and vendor exists.
  2. Creates `quantity` individual `Roll` documents in MongoDB with `Roll.insertMany(...)`.
  3. Immediately creates a `StockTransaction` of type `"RECEIPT"` with total metres and total cost.
- **`POST /api/rolls/cut`**:
  1. Checks `cutLength > 0` and finds the selected roll.
  2. Checks roll is `"Available"` and `remainingLength > 0`.
  3. **Over-cut guard**: If `cutNum > roll.remainingLength`, immediately returns `400` error `"Cannot cut Xm: exceeds available roll length (Ym)"`.
  4. Subtracts `cutNum` from `roll.remainingLength`. If `lengthAfter === 0`, automatically sets `roll.status = "Depleted"`. Saves the roll.
  5. Creates a `"CUT"` `StockTransaction` storing `lengthBefore` and `lengthAfter`.
- **`PATCH /api/rolls/:id/adjust`**:
  - If `action` is `"DAMAGED"` or `"UNUSABLE"`, requires a `reason`, updates roll status, and logs an `"ADJUSTMENT"` transaction (`lengthDelta: -lengthBefore`). From that moment on, available roll queries ignore this roll!
  - If `action` is `"ADJUST_LENGTH"`, validates `0 <= newLength <= originalLength`, updates `remainingLength`, and logs `"ADJUSTMENT"`.

### 11. `backend/routes/vendorRoutes.js`
- **`GET /api/vendors`**: Finds all vendors and runs an aggregation on `StockTransaction` (`type: "RECEIPT"`) to attach `totalOrders`, `totalRollsPurchased`, `totalLengthPurchased`, `totalSpend`, and `productsSuppliedCount`.
- **`GET /api/vendors/:id`**: Returns one vendor, all `RECEIPT` transactions from that vendor (`purchaseHistory`), and a `productBreakdown` showing every SKU supplied by that vendor.
- **`POST /api/vendors` & `PUT /api/vendors/:id`**: Create or edit vendor contact details (checking unique vendor `code`).

### 12. `backend/routes/transactionRoutes.js`
- **`GET /api/transactions`**: Filters `StockTransaction` by `type` (`All`, `RECEIPT`, `CUT`, `ADJUSTMENT`), `productId`, `vendorId`, or text `search` (matching product name/SKU, `rollIds`, `invoiceNumber`, `jobReference`, `reason`, `performedBy`), sorted newest first with pagination.

### 13. `backend/routes/dashboardRoutes.js`
- **`GET /api/dashboard`**: Runs parallel database queries to calculate:
  - `totalProducts` (active), `inactiveProducts`, `totalVendors`, `damagedRollsCount`
  - `totalAvailableRolls`, `totalAvailableLength`, `totalInventoryValue`
  - `lowStockProducts` (active products where `availableRolls < minStockLevel`, sorted lowest rolls first)
  - `categorySummary` (rolls & metres grouped by tape category)
  - `recentMovements` (latest 12 transactions)

### 14. `backend/routes/enquiryRoutes.js`
- **`GET /api/enquiries`**, **`POST /api/enquiries`**, **`PATCH /api/enquiries/:id`**: Reads, creates, and updates status of B2B contact form enquiries from the landing page.

### 15. `backend/seed.js`
Populates MongoDB with realistic sample data:
- `VENDORS_DATA`: 8 Indian industrial tape suppliers.
- `CATEGORIES`: 10 automotive tape categories with widths, thicknesses, lengths, brands, and prices.
- `build210Products()`: Loops 21 times per category across 10 categories = **210 tape products** (last 3 marked `isActive: false` to demonstrate deactivation).
- `seedDatabase()`: Clears old records, inserts 8 vendors and 210 products, generates **1,404 rolls** (some partially cut, some depleted, some damaged, and ~14–17 products intentionally low on stock for Admin Alerts), creates **325 stock transactions**, and adds **2 B2B enquiries**.

---

## Part 4: Frontend Core, SEO & Navigation (`frontend/`)

### 16. `frontend/index.html`, `public/robots.txt`, `public/sitemap.xml`
- `index.html`: Sets page `<title>`, SEO `<meta name="description">`, `<meta name="keywords">`, Open Graph (`og:*`) and Twitter tags for link previews, `<meta name="google-site-verification">`, Google Analytics (`gtag.js`), and Google Fonts (`Inter`, `Plus Jakarta Sans`, `JetBrains Mono`).
- `robots.txt`: Tells search engines to index public pages (`/`) and ignore `/api/`.
- `sitemap.xml`: Lists `/`, `/employee`, and `/admin` for search engine crawlers.

### 17. `frontend/src/main.jsx` & `frontend/src/App.jsx`
- `main.jsx`: Mounts the React `<App />` inside `<div id="root">` in `index.html`.
- `App.jsx`: Wraps the app in `<RouterProvider>`, renders `<Navbar />`, checks the current URL path (`/employee` -> `<EmployeePortal />`, `/admin` -> `<AdminPortal />`, everything else -> `<LandingPage />`), and renders `<Footer />`.

### 18. `frontend/src/utils/api.js`
Centralizes all HTTP calls to the backend (`http://localhost:5000/api`):
- `request(path, options)`: Uses `fetch()`, sets `Content-Type: application/json`, parses JSON, and throws clear readable error messages if the server is offline or returns `400`/`404`/`409`.
- Exports clean methods like `api.getProducts(...)`, `api.cutRoll(...)`, `api.receiveStock(...)`, `api.getDashboard()`, etc.

### 19. `frontend/src/utils/routerContext.js` & `frontend/src/utils/router.jsx`
Lightweight custom client-side router (no extra library needed):
- `routerContext.js`: Holds `RouterContext` and the `useRouter()` hook.
- `router.jsx`:
  - `RouterProvider`: Tracks `window.location.pathname`, provides `navigate(to)` using `window.history.pushState` (so page changes are instant without reloading!), handles `#hash` smooth scrolling, and updates `document.title` for `/`, `/employee`, and `/admin`.
  - `Link`: Renders a clickable `<a>` tag that uses `navigate()` instead of a full page reload.

### 20. `frontend/src/components/Icons.jsx`, `Navbar.jsx`, `Footer.jsx`
- `Icons.jsx`: Clean inline SVG icons (`BrandLogo`, `IconSearch`, `IconPackage`, `IconScissors`, etc.) so icons load instantaneously with zero external requests.
- `Navbar.jsx`: Sticky dark-navy top bar with Motobond logo, landing page section links, mobile hamburger menu toggle, and two separate direct portal buttons (**Employee Portal** and **Admin Portal**).
- `Footer.jsx`: Corporate footer with company links, portal links, sitemap/robots links, and headquarters details.

---

## Part 5: Frontend Pages & Portal Modules

### 21. `frontend/src/pages/LandingPage.jsx`
The public B2B website for Motobond Industries:
- **Hero Section**: Headline, CTA buttons to Employee & Admin portals, and an SVG engineering diagram showing `100m -> Cut 35m -> 65m` returned to shelf.
- **Overview & Capabilities**: Company story and 4 key metric cards (`200+ SKUs`, `100% Roll Traceability`, `±0.5mm Precision`, `Tier 1 & 2 Supply`).
- **Live Tape Catalog**: `useEffect` fetches products from `api.getProducts(...)` and categories from `api.getCategories()`. Users can search by SKU/name or click category pills.
- **Industries Served**: 6 automotive sub-assembly cards.
- **Portal Entry Cards & Enquiry Form**: Form state (`enquiryForm`) submits to `api.submitEnquiry(...)` and shows success/error banners.

### 22. `frontend/src/pages/EmployeePortal.jsx` & `frontend/src/components/inventory/*`
- **`EmployeePortal.jsx`**: Holds 4 tabs (`Inventory View`, `Add New Stock`, `Tape Cutting`, `Stock History`) and passes `refreshKey` + `cutContext` between tabs so clicking **Cut** on any product/roll jumps straight to the Tape Cutting form with that item pre-selected!
- **`InventoryView.jsx`**:
  - Fetches paginated products (`25` per page) with debounced search, category dropdown, and `Low-stock only` checkbox.
  - Clicking **View Rolls** calls `api.getProductById(id)` and opens a modal showing every individual roll's `rollId`, progress bar of `remainingLength / originalLength`, rack location, status badge, **Cut** button, and **Mark Damaged** inline form (`api.adjustRoll`).
- **`AddStockForm.jsx`**:
  - Loads all active products & vendors; includes a live search filter box above the product dropdown so finding 1 out of 200+ SKUs is effortless.
  - Auto-fills `lengthPerRoll` and `purchasePrice` when a product is picked; calculates total metres and cost in the right-hand summary card; submits via `api.receiveStock(...)` and displays the newly created Roll IDs.
- **`CutTapeForm.jsx`**:
  - Lets staff pick a product, then loads only `"Available"` rolls with `remainingLength > 0`.
  - Calculates `remainingAfterCut = roll.remainingLength - cutNum` live as you type.
  - Disables the submit button and shows a red warning if `cutNum > roll.remainingLength`.
  - Submits via `api.cutRoll(...)` and refreshes available rolls immediately.
- **`StockHistoryView.jsx`**:
  - Paginated table of all `RECEIPT`, `CUT`, and `ADJUSTMENT` transactions with search and type filtering.

### 23. `frontend/src/pages/AdminPortal.jsx` & `frontend/src/components/admin/*`
- **`AdminPortal.jsx`**: Has 8 tabs: `Dashboard`, `Products`, `Vendors`, `Low-Stock Alerts`, plus all 4 Employee inventory tabs (`Inventory View`, `Add Stock`, `Tape Cutting`, `Stock History`).
- **`AdminDashboard.jsx`**: Calls `api.getDashboard()` to display 6 KPI cards (Products, Available Rolls, Total Metres, Inventory Value `₹`, Low-Stock count, Vendors count), Low-Stock notifications with **Restock** buttons, Recent Stock Movements, and Category Breakdown table.
- **`ProductManagement.jsx`**: Full CRUD table for 210+ products with search, category filter, `Show deactivated` toggle, Add/Edit product modal (`createProduct` / `updateProduct`), and one-click **Deactivate / Reactivate** (`setProductStatus`).
- **`VendorManagement.jsx`**: Supplier directory showing orders, rolls, metres, spend, and SKU count per vendor; Add/Edit Vendor modal; and **Purchase History** modal (`getVendorById`) showing every product bought from that vendor plus chronological purchase receipts.
- **`LowStockAlerts.jsx`**: Displays only products below `minStockLevel`, lets Admin edit and save `minStockLevel` inline, and has a **Restock Now** button that jumps directly to **Add Stock** with that product selected.

### 24. `frontend/src/index.css` & `frontend/src/App.css`
- `index.css`: Defines clean CSS custom properties (`--navy-950`, `--accent`, `--primary`, `--success`, `--danger`, font families) and base resets.
- `App.css`: Responsive layout grids, sticky navbar, hero card, B2B product cards, portal tabs, data tables, modals, badges, and mobile/tablet breakpoints (`@media (max-width: 1024px)` and `@media (max-width: 768px)`).
