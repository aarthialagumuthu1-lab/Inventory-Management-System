# Live Presentation Walkthrough Script (Easy English)

Use this script when presenting the **Motobond Industries Inventory Management System** to evaluators, interviewers, or clients. Everything is written in **simple, natural English** with clear click-by-click instructions.

---

## Before You Start (30-Second Prep)

1. Make sure MongoDB is running and seeded (`cd backend && npm run seed`).
2. Start the project using `start-project.bat` (or `npm start` in `backend/` and `npm run dev` in `frontend/`).
3. Open `http://localhost:5173/` in Chrome in full-screen mode.

---

## Part 1: Introduction & Problem Statement (45 Seconds)

> **[SCREEN: Company Landing Page at `http://localhost:5173/`]**

**SAY:**
"Hello everyone! Today I am presenting the **Motobond Industries Inventory Management System**, built using the **MERN stack** — MongoDB, Express.js, React.js, and Node.js.

Let me quickly explain the real-world problem this solves. Motobond Industries supplies over **200 types of industrial adhesive tapes** in roll form from multiple vendors to Tier 1 and Tier 2 automotive manufacturers.

In a normal warehouse, employees don't always use a full roll. For example, they might take a **100-metre roll**, cut **35 metres** for an assembly job, and put the remaining **65 metres** back on the shelf. Normal inventory software only counts '1 roll' — it cannot track that 65 metres are left on that specific roll.

So our system tracks **both** the total number of available rolls **and** the exact remaining length of **every single physical roll** in metres."

---

## Part 2: Company Landing Page & SEO (1 Minute)

> **[ACTION: Slowly scroll through the Landing Page (`/`)]**

**SAY:**
"First, here is our **Company Landing Page** for Motobond Industries.
- At the top, you can see our clean B2B navigation bar with direct, **no-login-needed** buttons for the **Employee Portal** and **Admin Portal**, just as required.
- Right here in the Hero section, we clearly explain our automotive adhesive business and show a live visual of how roll cutting works (`100m -> Cut 35m -> 65m returned to shelf`).
- As I scroll down, we have our **Company Overview** and **Capabilities** — showing 200+ active SKUs, 100% roll-level traceability, and precision slitting."

> **[ACTION: Click one or two Category Pills in the Product Catalog section and type `DAF` in the search box]**

**SAY:**
"This **Tape Catalog** is connected live to our MongoDB database. We seeded **210 real automotive tape products** across 10 categories. You can filter by category or search by SKU or product name, and each card shows the live roll count and total metres available.

Below that, we showcase **Industries Served** and an interactive **B2B Enquiry Form** that saves customer enquiries directly into MongoDB. We also implemented SEO best practices — semantic meta tags, Open Graph tags, Google Analytics/Search Console hooks, `robots.txt`, and `sitemap.xml`."

---

## Part 3: Employee Portal Walkthrough (2.5 Minutes)

> **[ACTION: Click "Employee Portal" in the top navigation bar (`/employee`)]**

**SAY:**
"Now let's open the **Employee Portal**. Notice it opens directly without asking for a username or password so warehouse staff can work quickly. There are 4 main tabs: **Inventory View**, **Add New Stock**, **Tape Cutting**, and **Stock History**."

### Step 3A: Inventory View & Individual Roll Inspection
> **[ACTION: Type `MB-DAF-001` in the search bar, then click "View Rolls" on the product]**

**SAY:**
"In **Inventory View**, employees can search across all 200+ products by name, SKU, or brand. For each product, we see both the **available roll count** and the **total length in metres**.

When I click **View Rolls**, a window opens showing **every individual roll** on the shelf with its unique **Roll ID**, which **vendor** supplied it, its **remaining length vs original length**, rack location, and status. If any roll gets damaged, staff can click **Mark Damaged**, enter a reason, and the system immediately excludes that roll from available stock."

> **[ACTION: Close the modal, or click "Cut" directly on an available roll]**

### Step 3B: Tape Cutting & Over-Cut Protection
> **[ACTION: Go to the "Tape Cutting" tab. Select a product and an available roll (note its remaining length, e.g., 50m).]**

**SAY:**
"Next is **Tape Cutting**. First, let's test our safety validation. Suppose a roll has 50 metres left and someone accidentally types **999 metres** to cut."

> **[ACTION: Type `999` in "Required Cutting Length"]**

**SAY:**
"You can see the system immediately shows a red error — **cannot cut beyond the available roll length** — and disables the submit button. Both our React frontend and Express backend enforce this rule.

Now let's enter a valid cut, say **15 metres**, add a work order reference like `WO-DEMO-1`, and click **Confirm Cut & Return Roll to Shelf**."

> **[ACTION: Enter `15`, click "Confirm Cut & Return Roll to Shelf"]**

**SAY:**
"Immediately, that exact roll's remaining length drops by 15 metres in MongoDB, and if a roll ever reaches `0 metres`, it automatically moves to **Depleted** status."

### Step 3C: Add New Stock
> **[ACTION: Click the "Add New Stock" tab]**

**SAY:**
"When new stock arrives, staff use **Add New Stock**. They search and select an existing product, enter the number of rolls received, the length per roll, pick the **vendor** (a single product can be purchased from multiple vendors), and enter the invoice number. On the right, a live summary calculates total metres and purchase cost, and submitting generates unique Roll IDs automatically."

### Step 3D: Stock History
> **[ACTION: Click the "Stock History" tab]**

**SAY:**
"Finally, **Stock History** gives a complete audit log of every stock receipt (`RECEIPT`), tape cut (`CUT`), and damage adjustment (`ADJUSTMENT`) — including the cut we just performed a few seconds ago, with exact before-and-after lengths and timestamps."

---

## Part 4: Admin Portal Walkthrough (2 Minutes)

> **[ACTION: Click "Admin Portal" in the top navigation bar (`/admin`)]**

**SAY:**
"Now let's switch to the **Admin Portal**. It includes all the inventory tools from the Employee Portal plus 4 management views: **Dashboard**, **Products**, **Vendors**, and **Low-Stock Alerts**."

### Step 4A: Admin Dashboard
> **[ACTION: Point to the 6 KPI cards, Low-Stock Notifications, and Recent Stock Movements]**

**SAY:**
"On the **Dashboard**, management sees live KPIs calculated directly from MongoDB:
- Total active products (`207` active, `3` deactivated)
- Total available rolls (excluding damaged and depleted rolls)
- Total inventory length in metres
- **Total inventory value in Rupees**, calculated proportionally based on each roll's remaining metres
- **Low-stock products** and **Active vendors**, plus recent stock movements and a category-wise stock breakdown."

### Step 4B: Product Management
> **[ACTION: Click the "Products" tab. Show "Add New Product" or click "Deactivate" / "Edit" on a row]**

**SAY:**
"In **Product Management**, the Admin can add new SKUs, edit dimensions, standard roll length, purchase price, selling price, minimum stock threshold, or **deactivate** discontinued products without losing historical records."

### Step 4C: Vendor Management
> **[ACTION: Click the "Vendors" tab, then click "Purchase History" on any vendor]**

**SAY:**
"In **Vendor Management**, we maintain full vendor contact details and see how many SKUs, rolls, metres, and total spend we have with each supplier. Clicking **Purchase History** opens a detailed breakdown of every product bought from that vendor and every past receipt invoice."

### Step 4D: Low-Stock Alerts
> **[ACTION: Click the "Low-Stock Alerts" tab]**

**SAY:**
"Finally, **Low-Stock Alerts** highlights every active product whose available rolls have fallen below its minimum threshold. From here, the Admin can adjust the minimum threshold inline or click **Restock Now** to jump directly to adding stock for that item."

---

## Part 5: Closing (30 Seconds)

**SAY:**
"To summarize, this MERN application covers the full lifecycle of Motobond Industries — from a public SEO-ready corporate website with live catalog and enquiry capture, to shop-floor roll-by-roll cutting and receipt tracking, to executive admin visibility over valuation, vendors, and low-stock alerts. Thank you! I am happy to answer any questions."

---

## Quick Q&A Cheat Sheet (Easy Answers for Common Questions)

1. **Q: Why do you track both rolls and metres?**
   - *A:* Because employees cut partial lengths from rolls and return the leftover roll to the shelf. Tracking only roll count would wrongly treat a half-used roll the same as a brand-new roll.
2. **Q: How do you prevent cutting more tape than what is left on a roll?**
   - *A:* We validate it in two places: on the frontend (`CutTapeForm.jsx` disables submit if `cutLength > remainingLength`) and on the backend (`POST /api/rolls/cut` returns HTTP `400` if `cutNum > roll.remainingLength`).
3. **Q: What happens when a roll becomes damaged or reaches 0 metres?**
   - *A:* At `0m`, its status becomes `Depleted`. If marked `Damaged` or `Unusable`, all available stock queries and dashboard valuations exclude it immediately while preserving an `ADJUSTMENT` record in `StockTransaction`.
4. **Q: Can one product be bought from multiple vendors?**
   - *A:* Yes! Every `Roll` and `StockTransaction` stores a `vendor` reference, so the same SKU can have rolls from different vendors, and Vendor Management tracks every product supplied by each vendor.
5. **Q: How did you verify the system handles 200+ products?**
   - *A:* Our `backend/seed.js` seeds 210 products across 10 categories and 1,404 rolls, and both portals use indexed search, category filters, and pagination (`25` items per page) for fast performance.
