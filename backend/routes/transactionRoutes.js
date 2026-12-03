const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const StockTransaction = require("../models/StockTransaction");
const Product = require("../models/Product");

// GET /api/transactions - List stock receipts, cuts, and adjustments
router.get("/", async (req, res) => {
  try {
    const { type = "All", productId, vendorId, search = "", page = "1", limit = "50" } = req.query;
    const filter = {};

    if (type && type !== "All") {
      filter.type = type;
    }
    if (productId && mongoose.Types.ObjectId.isValid(productId)) {
      filter.product = productId;
    }
    if (vendorId && mongoose.Types.ObjectId.isValid(vendorId)) {
      filter.vendor = vendorId;
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      const matchingProducts = await Product.find({
        $or: [{ name: regex }, { sku: regex }],
      })
        .select("_id")
        .lean();
      const matchingProductIds = matchingProducts.map((p) => p._id);

      filter.$or = [
        { product: { $in: matchingProductIds } },
        { rollIds: regex },
        { invoiceNumber: regex },
        { jobReference: regex },
        { reason: regex },
        { performedBy: regex },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));

    const [transactions, total] = await Promise.all([
      StockTransaction.find(filter)
        .populate("product", "name sku category width brand")
        .populate("vendor", "name code")
        .populate("roll", "rollId remainingLength originalLength status")
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      StockTransaction.countDocuments(filter),
    ]);

    res.json({
      transactions,
      total,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
