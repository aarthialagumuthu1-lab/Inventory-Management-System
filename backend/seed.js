require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");
const Vendor = require("./models/Vendor");
const Roll = require("./models/Roll");
const StockTransaction = require("./models/StockTransaction");
const Enquiry = require("./models/Enquiry");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/motobond_inventory";

const VENDORS_DATA = [
  {
    name: "Apex Industrial Tapes Pvt. Ltd.",
    code: "VND-APEX",
    contactPerson: "Rajesh Kulkarni",
    phone: "+91-98204-55120",
    email: "supply@apextapes.in",
    address: "Plot 42, MIDC Bhosari",
    city: "Pune",
    gstNumber: "27AABCA4812K1Z5",
    notes: "Primary supplier for VHB & Acrylic Foam automotive tapes",
  },
  {
    name: "Nitto Polymer Solutions India",
    code: "VND-NITTO",
    contactPerson: "Meera Nair",
    phone: "+91-98401-22390",
    email: "orders@nittopolymer.co.in",
    address: "SIPCO Industrial Park, Sriperumbudur",
    city: "Chennai",
    gstNumber: "33AAACN7291P1Z2",
    notes: "Wire harness PVC & fleece tape specialist",
  },
  {
    name: "Tesa Precision Adhesives Ltd.",
    code: "VND-TESA",
    contactPerson: "Vikram Deshmukh",
    phone: "+91-98112-88401",
    email: "b2b@tesaprecision.in",
    address: "Phase IV, Udyog Vihar",
    city: "Gurugram",
    gstNumber: "06AABCT5910M1Z9",
    notes: "OEM exterior trim & emblem mounting tapes",
  },
  {
    name: "3M Automotive Supply Hub",
    code: "VND-3MAUTO",
    contactPerson: "Ananya Iyer",
    phone: "+91-99001-77640",
    email: "automotive@3mhub.in",
    address: "Electronics City Phase II",
    city: "Bengaluru",
    gstNumber: "29AAAC38401L1Z4",
    notes: "High-temp masking, VHB, and surface protection films",
  },
  {
    name: "Shree Ganesh Foams & Tapes",
    code: "VND-SGF",
    contactPerson: "Prakash Patel",
    phone: "+91-98250-33192",
    email: "sales@ganeshfoamtapes.com",
    address: "GIDC Industrial Estate, Sanand",
    city: "Ahmedabad",
    gstNumber: "24AAACS9102D1Z8",
    notes: "NVH EPDM & EVA foam gasket tapes for Tier 1 suppliers",
  },
  {
    name: "Bharat Coated Films & Foils",
    code: "VND-BCFF",
    contactPerson: "Sandeep Sharma",
    phone: "+91-97170-61045",
    email: "dispatch@bharatcoated.in",
    address: "IMT Manesar Sector 7",
    city: "Manesar",
    gstNumber: "06AAACB8124R1Z1",
    notes: "Aluminum foil heat-shield and PET electrical insulation tapes",
  },
  {
    name: "Zenith Adhesive Converters",
    code: "VND-ZENITH",
    contactPerson: "Kavita Joshi",
    phone: "+91-98902-44710",
    email: "procurement@zenithconverters.in",
    address: "Chakan Industrial Area Phase II",
    city: "Pune",
    gstNumber: "27AAACZ3490E1Z7",
    notes: "Custom-slit transfer adhesive & BOPP branding tapes",
  },
  {
    name: "Kores Industrial Packaging Co.",
    code: "VND-KORES",
    contactPerson: "Arjun Verma",
    phone: "+91-98331-90218",
    email: "industrial@korespack.in",
    address: "TTC Industrial Area, Rabale",
    city: "Navi Mumbai",
    gstNumber: "27AAACK1182H1Z3",
    notes: "Bulk carton sealing, BOPP branding, and protective films",
  },
];

const CATEGORIES = [
  {
    name: "Double-Sided Acrylic Foam",
    prefix: "DAF",
    brands: ["Motobond Pro", "3M Automotive", "Tesa ACX", "Apex VHB"],
    widths: [6, 9, 12, 19, 25],
    thicknesses: [0.4, 0.8, 1.1, 1.5, 2.0],
    lengths: [33, 50, 66],
    basePurchase: 850,
    application: "Emblem, badge, molding & trim attachment for OEM assembly",
  },
  {
    name: "PVC Wire Harness Tape",
    prefix: "PVC",
    brands: ["Motobond Harness", "Nitto Denko", "Tesa Auto", "Apex Volt"],
    widths: [15, 19, 25, 38],
    thicknesses: [0.13, 0.15, 0.18],
    lengths: [25, 50, 100],
    basePurchase: 320,
    application: "Engine bay and chassis wiring loom bundling & abrasion protection",
  },
  {
    name: "Cloth & Fleece Harness Tape",
    prefix: "CLH",
    brands: ["Tesa Fleece", "Motobond Quiet", "Certoplast", "Coroplast"],
    widths: [9, 19, 25, 32],
    thicknesses: [0.22, 0.28, 0.35],
    lengths: [25, 50],
    basePurchase: 540,
    application: "NVH rattle damping for interior cabin wire harnesses",
  },
  {
    name: "High-Temp Masking Tape",
    prefix: "HTM",
    brands: ["3M Automotive", "Motobond Paint", "Tesa Mask", "Saint-Gobain"],
    widths: [12, 18, 24, 36, 48],
    thicknesses: [0.14, 0.16, 0.19],
    lengths: [50, 60],
    basePurchase: 410,
    application: "OEM paint booth baking cycles up to 160°C without residue",
  },
  {
    name: "Transfer Adhesive Tape",
    prefix: "TRF",
    brands: ["Motobond Stick", "3M ATG", "Avery Dennison", "Lohmann"],
    widths: [12, 19, 25, 50],
    thicknesses: [0.05, 0.08, 0.13],
    lengths: [50, 100],
    basePurchase: 690,
    application: "Automotive graphic decals, nameplates & foam lamination",
  },
  {
    name: "Foam Gasket & NVH Tape",
    prefix: "FGN",
    brands: ["Motobond Seal", "Shree Ganesh", "Rogers Poron", "Sekisui"],
    widths: [10, 15, 20, 30, 50],
    thicknesses: [1.0, 2.0, 3.0, 5.0],
    lengths: [25, 30, 50],
    basePurchase: 620,
    application: "Door panel sealing, HVAC duct gasketing & vibration damping",
  },
  {
    name: "Aluminum Foil Heat-Shield Tape",
    prefix: "ALF",
    brands: ["Motobond Shield", "Bharat Foil", "3M Thermal", "Tesa Metal"],
    widths: [25, 48, 50, 75],
    thicknesses: [0.07, 0.1, 0.15],
    lengths: [45, 50, 100],
    basePurchase: 780,
    application: "Exhaust tunnel thermal reflection & EV battery pack shielding",
  },
  {
    name: "PET & Kapton Electrical Tape",
    prefix: "PET",
    brands: ["Motobond Volt", "Nitto Poly", "3M Insul", "Bharat Coated"],
    widths: [12, 19, 25, 50],
    thicknesses: [0.06, 0.08, 0.1],
    lengths: [33, 66, 100],
    basePurchase: 590,
    application: "EV traction motor winding, busbar & battery cell insulation",
  },
  {
    name: "BOPP Branding & Carton Tape",
    prefix: "BOP",
    brands: ["Motobond Pack", "Kores Industrial", "Zenith Seal", "Wonder"],
    widths: [24, 48, 60, 72],
    thicknesses: [0.045, 0.05, 0.065],
    lengths: [65, 100, 150],
    basePurchase: 190,
    application: "Tier 1 & Tier 2 component dispatch branding & tamper-evident sealing",
  },
  {
    name: "Surface Protection Film",
    prefix: "SPF",
    brands: ["Motobond Guard", "3M Shield", "Nitto Protect", "Polifilm"],
    widths: [50, 75, 100, 150],
    thicknesses: [0.05, 0.07, 0.1],
    lengths: [100, 150, 200],
    basePurchase: 920,
    application: "Scratch & UV protection for painted bumpers, chrome trim & headlamps",
  },
];

function build210Products() {
  const products = [];
  let counter = 1;

  // 21 variants per category across 10 categories = 210 products (>= 200 requirement)
  for (const cat of CATEGORIES) {
    for (let i = 0; i < 21; i++) {
      const brand = cat.brands[i % cat.brands.length];
      const width = cat.widths[i % cat.widths.length];
      const thickness = cat.thicknesses[Math.floor(i / cat.widths.length) % cat.thicknesses.length];
      const standardRollLength = cat.lengths[i % cat.lengths.length];
      const seriesNum = 100 + counter;
      const sku = `MB-${cat.prefix}-${String(counter).padStart(3, "0")}`;
      const purchasePrice = Math.round(
        cat.basePurchase * (0.75 + (width / 50) * 0.45) * (standardRollLength / 50)
      );
      const sellingPrice = Math.round(purchasePrice * 1.28);
      const minStockLevel = i < 2 ? 6 : 4;

      products.push({
        name: `${brand} ${cat.name} ${seriesNum} (${width}mm x ${standardRollLength}m)`,
        sku,
        category: cat.name,
        width,
        thickness,
        brand,
        standardRollLength,
        purchasePrice,
        sellingPrice,
        minStockLevel,
        application: cat.application,
        description: `Industrial-grade ${cat.name.toLowerCase()} engineered for Tier 1/Tier 2 automotive assembly. Width ${width}mm, thickness ${thickness}mm, ${standardRollLength}m per roll.`,
        isActive: counter <= 207, // Keep 3 deactivated sample products to demonstrate Admin deactivation filter
      });

      counter += 1;
    }
  }
  return products;
}

async function seedDatabase() {
  try {
    const safeUri = MONGO_URI.replace(/\/\/([^:]+):([^@]+)@/, "//$1:***@");
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    console.log("Connected to MongoDB for seeding:", safeUri);

    await Promise.all([
      Product.deleteMany({}),
      Vendor.deleteMany({}),
      Roll.deleteMany({}),
      StockTransaction.deleteMany({}),
      Enquiry.deleteMany({}),
    ]);

    const vendors = await Vendor.insertMany(VENDORS_DATA);
    console.log(`Seeded ${vendors.length} vendors`);

    const productsInput = build210Products();
    const products = await Product.insertMany(productsInput);
    console.log(`Seeded ${products.length} products`);

    const rollsToInsert = [];
    const transactionsToInsert = [];

    const now = Date.now();

    for (let idx = 0; idx < products.length; idx++) {
      const prod = products[idx];
      const primaryVendor = vendors[idx % vendors.length];
      const secondaryVendor = vendors[(idx + 3) % vendors.length];

      // Make ~14 products deliberately low-stock (below minStockLevel) so Admin Alerts light up!
      const isLowStockSample = idx % 15 === 0 && prod.isActive;
      const rollCount = !prod.isActive ? 0 : isLowStockSample ? 2 : 5 + (idx % 5);

      const batchRollIds = [];
      const batchVendor = primaryVendor;
      const receiptDate = new Date(now - (30 - (idx % 25)) * 24 * 60 * 60 * 1000);

      for (let r = 1; r <= rollCount; r++) {
        // Multi-vendor demonstration on every 3rd roll of rich products
        const rollVendor = r % 3 === 0 && !isLowStockSample ? secondaryVendor : batchVendor;
        const rollId = `RL-${prod.sku.replace("MB-", "")}-${String(r).padStart(4, "0")}`;

        // Create some partially cut rolls, 1 depleted roll on some products, and 1 damaged roll on select products
        let remainingLength = prod.standardRollLength;
        let status = "Available";
        let damageReason = "";

        if (r === 1 && idx % 2 === 0) {
          const cutAmt = Math.min(prod.standardRollLength - 5, 15 + (idx % 20));
          remainingLength = Number((prod.standardRollLength - cutAmt).toFixed(2));
        } else if (r === rollCount && idx % 18 === 0 && !isLowStockSample) {
          status = "Damaged";
          damageReason = "Edge crush during transit handling";
        } else if (r === rollCount && idx % 24 === 0 && !isLowStockSample) {
          remainingLength = 0;
          status = "Depleted";
        }

        batchRollIds.push({
          product: prod._id,
          vendor: rollVendor._id,
          rollId,
          originalLength: prod.standardRollLength,
          remainingLength,
          purchasePrice: prod.purchasePrice,
          batchNumber: `B26-${String(100 + idx)}`,
          invoiceNumber: `INV-${202600 + idx}`,
          location: `Zone ${String.fromCharCode(65 + (idx % 4))}-R${1 + (idx % 12)}`,
          status,
          damageReason,
          receivedAt: receiptDate,
        });
      }

      if (batchRollIds.length > 0) {
        rollsToInsert.push(...batchRollIds);
      }
    }

    const insertedRolls = await Roll.insertMany(rollsToInsert);
    console.log(`Seeded ${insertedRolls.length} individual rolls`);

    // Group rolls by product to create realistic RECEIPT, CUT, and ADJUSTMENT transactions
    const rollsByProduct = new Map();
    for (const roll of insertedRolls) {
      const key = String(roll.product);
      if (!rollsByProduct.has(key)) rollsByProduct.set(key, []);
      rollsByProduct.get(key).push(roll);
    }

    for (let idx = 0; idx < products.length; idx++) {
      const prod = products[idx];
      const prodRolls = rollsByProduct.get(String(prod._id)) || [];
      if (prodRolls.length === 0) continue;

      const receiptDate = new Date(now - (28 - (idx % 24)) * 24 * 60 * 60 * 1000);
      const primaryVendor = vendors[idx % vendors.length];

      transactionsToInsert.push({
        type: "RECEIPT",
        product: prod._id,
        rolls: prodRolls.map((r) => r._id),
        rollIds: prodRolls.map((r) => r.rollId),
        vendor: primaryVendor._id,
        quantityRolls: prodRolls.length,
        lengthDelta: prodRolls.length * prod.standardRollLength,
        unitPrice: prod.purchasePrice,
        totalAmount: prodRolls.length * prod.purchasePrice,
        invoiceNumber: `INV-${202600 + idx}`,
        performedBy: "Stores Receiving",
        reason: `Initial bulk stock receipt from ${primaryVendor.name}`,
        createdAt: receiptDate,
        updatedAt: receiptDate,
      });

      // Add cut history for partially cut or depleted rolls
      for (const roll of prodRolls) {
        if (roll.status === "Available" && roll.remainingLength < roll.originalLength) {
          const cutAmt = Number((roll.originalLength - roll.remainingLength).toFixed(2));
          const cutDate = new Date(receiptDate.getTime() + 36 * 60 * 60 * 1000);
          transactionsToInsert.push({
            type: "CUT",
            product: prod._id,
            roll: roll._id,
            rollIds: [roll.rollId],
            vendor: roll.vendor,
            quantityRolls: 1,
            lengthDelta: -cutAmt,
            lengthBefore: roll.originalLength,
            lengthAfter: roll.remainingLength,
            jobReference: `WO-AUTO-${4000 + idx}`,
            performedBy: idx % 2 === 0 ? "Ramesh K." : "Suresh M.",
            reason: `Production cut ${cutAmt}m for Tier-1 OEM batch`,
            createdAt: cutDate,
            updatedAt: cutDate,
          });
        } else if (roll.status === "Depleted") {
          const cutDate = new Date(receiptDate.getTime() + 48 * 60 * 60 * 1000);
          transactionsToInsert.push({
            type: "CUT",
            product: prod._id,
            roll: roll._id,
            rollIds: [roll.rollId],
            vendor: roll.vendor,
            quantityRolls: 1,
            lengthDelta: -roll.originalLength,
            lengthBefore: roll.originalLength,
            lengthAfter: 0,
            jobReference: `WO-AUTO-${5000 + idx}`,
            performedBy: "Ramesh K.",
            reason: `Full roll consumed on assembly line`,
            createdAt: cutDate,
            updatedAt: cutDate,
          });
        } else if (roll.status === "Damaged") {
          const adjDate = new Date(receiptDate.getTime() + 12 * 60 * 60 * 1000);
          transactionsToInsert.push({
            type: "ADJUSTMENT",
            product: prod._id,
            roll: roll._id,
            rollIds: [roll.rollId],
            vendor: roll.vendor,
            quantityRolls: 1,
            lengthDelta: -roll.remainingLength,
            lengthBefore: roll.remainingLength,
            lengthAfter: 0,
            performedBy: "QA Inspector",
            reason: `Marked Damaged: ${roll.damageReason}`,
            createdAt: adjDate,
            updatedAt: adjDate,
          });
        }
      }
    }

    await StockTransaction.insertMany(transactionsToInsert);
    console.log(`Seeded ${transactionsToInsert.length} stock transactions`);

    await Enquiry.insertMany([
      {
        companyName: "Mahindra Automotive Components Ltd.",
        contactName: "Siddharth Rao",
        email: "s.rao@mahindracomp.example.com",
        phone: "+91-98201-11223",
        tapeCategory: "Double-Sided Acrylic Foam",
        message: "Looking for 19mm x 50m high-bond acrylic foam tape for exterior trim emblems, 400 rolls/month.",
        status: "New",
      },
      {
        companyName: "Motherson Sumi Wiring Systems",
        contactName: "Deepa Krishnan",
        email: "deepa.k@msws.example.com",
        phone: "+91-98409-44556",
        tapeCategory: "Cloth & Fleece Harness Tape",
        message: "Require NVH fleece wire harness tape 19mm x 25m samples with batch traceability certificates.",
        status: "Contacted",
      },
    ]);
    console.log("Seeded sample B2B enquiries");

    console.log("Motobond Industries database seeding complete!");
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error.message || error);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
}

seedDatabase();
