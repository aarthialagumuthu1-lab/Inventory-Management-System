const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Product = require("../models/Product");
const Roll = require("../models/Roll");
const StockTransaction = require("../models/StockTransaction");

// Helper to compute roll aggregations per product
async function getRollStatsByProductIds(productIds) {
  const matchStage = {
    product: { $in: productIds },
  };

  const stats = await Roll.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: "$product",
        availableRolls: {
          $sum: {
            $cond: [
              { $and: [{ $eq: ["$status", "Available"] }, { $gt: ["$remainingLength", 0] }] },
              1,
              0,
            ],
          },
        },
        totalAvailableLength: {
          $sum: {
            $cond: [
              { $and: [{ $eq: ["$status", "Available"] }, { $gt: ["$remainingLength", 0] }] },
              "$remainingLength",
              0,
            ],
          },
        },
        damagedRolls: {
          $sum: {
            $cond: [{ $in: ["$status", ["Damaged", "Unusable"]] }, 1, 0],
          },
        },
        depletedRolls: {
          $sum: {
            $cond: [{ $eq: ["$status", "Depleted"] }, 1, 0],
          },
        },
        rollValueSum: {
          $sum: {
            $cond: [
              { $and: [{ $eq: ["$status", "Available"] }, { $gt: ["$remainingLength", 0] }] },
              {
                $multiply: [
                  {
                    $cond: [
                      { $gt: ["$originalLength", 0] },
                      { $divide: ["$remainingLength", "$originalLength"] },
                      0,
                    ],
                  },
                  { $ifNull: ["$purchasePrice", 0] },
                ],
              },
              0,
            ],
          },
        },
      },
    },
  ]);

  const map = new Map();
  for (const s of stats) {
    map.set(String(s._id), s);
  }
  return map;
}

// GET /api/products/categories - Distinct categories with counts
router.get("/categories", async (req, res) => {
  try {
    const categories = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);
    res.json(categories.map((c) => ({ name: c._id, count: c.count })));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/products - List products with search, category filter, pagination & live roll stats
router.get("/", async (req, res) => {
  try {
    const {
      search = "",
      category = "",
      includeInactive = "false",
      lowStockOnly = "false",
      page = "1",
      limit = "50",
      all = "false",
    } = req.query;

    const filter = {};
    if (includeInactive !== "true") {
      filter.isActive = true;
    }
    if (category && category !== "All") {
      filter.category = category;
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: regex }, { sku: regex }, { brand: regex }, { category: regex }];
    }

    const rawProducts = await Product.find(filter).sort({ name: 1 }).lean();
    const productIds = rawProducts.map((p) => p._id);
    const statsMap = await getRollStatsByProductIds(productIds);

    let enriched = rawProducts.map((product) => {
      const stat = statsMap.get(String(product._id)) || {
        availableRolls: 0,
        totalAvailableLength: 0,
        damagedRolls: 0,
        depletedRolls: 0,
        rollValueSum: 0,
      };
      const totalAvailableLength = Number((stat.totalAvailableLength || 0).toFixed(2));
      // Fallback value calculation using product.purchasePrice if roll purchasePrice was 0
      const fallbackValue =
        product.standardRollLength > 0
          ? (totalAvailableLength / product.standardRollLength) * (product.purchasePrice || 0)
          : 0;
      const inventoryValue = Number(
        (stat.rollValueSum > 0 ? stat.rollValueSum : fallbackValue).toFixed(2)
      );
      const isLowStock = product.isActive && stat.availableRolls < product.minStockLevel;

      return {
        ...product,
        availableRolls: stat.availableRolls,
        totalAvailableLength,
        damagedRolls: stat.damagedRolls,
        depletedRolls: stat.depletedRolls,
        inventoryValue,
        isLowStock,
      };
    });

    if (lowStockOnly === "true") {
      enriched = enriched.filter((p) => p.isLowStock);
    }

    const total = enriched.length;
    if (all === "true") {
      return res.json({
        products: enriched,
        total,
        page: 1,
        totalPages: 1,
      });
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(250, Math.max(1, parseInt(limit, 10) || 50));
    const start = (pageNum - 1) * limitNum;
    const paginated = enriched.slice(start, start + limitNum);

    res.json({
      products: paginated,
      total,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/products/:id - Product detail with individual rolls and recent transactions
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }
    const product = await Product.findById(req.params.id).lean();
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const rolls = await Roll.find({ product: product._id })
      .populate("vendor", "name code")
      .sort({ status: 1, remainingLength: 1, createdAt: -1 })
      .lean();

    const availableRolls = rolls.filter((r) => r.status === "Available" && r.remainingLength > 0);
    const totalAvailableLength = Number(
      availableRolls.reduce((sum, r) => sum + r.remainingLength, 0).toFixed(2)
    );

    const transactions = await StockTransaction.find({ product: product._id })
      .populate("vendor", "name code")
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.json({
      product: {
        ...product,
        availableRolls: availableRolls.length,
        totalAvailableLength,
        isLowStock: product.isActive && availableRolls.length < product.minStockLevel,
      },
      rolls,
      transactions,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/products - Add a new product
router.post("/", async (req, res) => {
  try {
    const {
      name,
      sku,
      category,
      width,
      thickness,
      brand,
      standardRollLength,
      purchasePrice,
      sellingPrice,
      minStockLevel,
      application,
      description,
    } = req.body;

    if (!name || !sku || !category || !brand) {
      return res.status(400).json({
        message: "Product name, SKU, category, and brand are required",
      });
    }

    const existingSku = await Product.findOne({ sku: sku.trim().toUpperCase() });
    if (existingSku) {
      return res.status(409).json({ message: `SKU "${sku.toUpperCase()}" already exists` });
    }

    const product = new Product({
      name,
      sku: sku.trim().toUpperCase(),
      category,
      width: Number(width),
      thickness: Number(thickness),
      brand,
      standardRollLength: Number(standardRollLength),
      purchasePrice: Number(purchasePrice) || 0,
      sellingPrice: Number(sellingPrice) || 0,
      minStockLevel: minStockLevel !== undefined ? Number(minStockLevel) : 5,
      application: application || "",
      description: description || "",
    });

    const savedProduct = await product.save();
    res.status(201).json(savedProduct);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "SKU must be unique" });
    }
    res.status(400).json({ message: error.message });
  }
});

// PUT /api/products/:id - Edit product
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const updates = { ...req.body };
    if (updates.sku) {
      updates.sku = updates.sku.trim().toUpperCase();
      const duplicate = await Product.findOne({
        sku: updates.sku,
        _id: { $ne: req.params.id },
      });
      if (duplicate) {
        return res.status(409).json({ message: `SKU "${updates.sku}" is already in use` });
      }
    }

    const updated = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PATCH /api/products/:id/status - Activate or deactivate product
router.patch("/:id/status", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }
    const { isActive } = req.body;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: Boolean(isActive) },
      { new: true }
    );
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
