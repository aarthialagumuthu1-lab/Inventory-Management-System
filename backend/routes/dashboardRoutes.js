const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const Roll = require("../models/Roll");
const Vendor = require("../models/Vendor");
const StockTransaction = require("../models/StockTransaction");

// GET /api/dashboard - Admin dashboard KPIs, low-stock alerts, category summary & recent movements
router.get("/", async (req, res) => {
  try {
    const [activeProducts, inactiveCount, totalVendors, damagedRollsCount, rollAgg, recentMovements] =
      await Promise.all([
        Product.find({ isActive: true }).lean(),
        Product.countDocuments({ isActive: false }),
        Vendor.countDocuments({ isActive: true }),
        Roll.countDocuments({ status: { $in: ["Damaged", "Unusable"] } }),
        Roll.aggregate([
          { $match: { status: "Available", remainingLength: { $gt: 0 } } },
          {
            $group: {
              _id: "$product",
              availableRolls: { $sum: 1 },
              totalAvailableLength: { $sum: "$remainingLength" },
              rollValueSum: {
                $sum: {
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
              },
            },
          },
        ]),
        StockTransaction.find()
          .populate("product", "name sku category")
          .populate("vendor", "name code")
          .sort({ createdAt: -1 })
          .limit(12)
          .lean(),
      ]);

    const rollMap = new Map(rollAgg.map((r) => [String(r._id), r]));

    let totalAvailableRolls = 0;
    let totalAvailableLength = 0;
    let totalInventoryValue = 0;
    const lowStockProducts = [];
    const categoryMap = new Map();

    for (const prod of activeProducts) {
      const r = rollMap.get(String(prod._id));
      const rolls = r ? r.availableRolls : 0;
      const length = r ? Number(r.totalAvailableLength.toFixed(2)) : 0;
      const fallbackVal =
        prod.standardRollLength > 0
          ? (length / prod.standardRollLength) * (prod.purchasePrice || 0)
          : 0;
      const value = r && r.rollValueSum > 0 ? r.rollValueSum : fallbackVal;

      totalAvailableRolls += rolls;
      totalAvailableLength += length;
      totalInventoryValue += value;

      if (rolls < prod.minStockLevel) {
        lowStockProducts.push({
          _id: prod._id,
          name: prod.name,
          sku: prod.sku,
          category: prod.category,
          brand: prod.brand,
          availableRolls: rolls,
          totalAvailableLength: length,
          minStockLevel: prod.minStockLevel,
          deficit: prod.minStockLevel - rolls,
          standardRollLength: prod.standardRollLength,
          purchasePrice: prod.purchasePrice,
        });
      }

      const cat = categoryMap.get(prod.category) || {
        category: prod.category,
        productCount: 0,
        availableRolls: 0,
        totalLength: 0,
      };
      cat.productCount += 1;
      cat.availableRolls += rolls;
      cat.totalLength = Number((cat.totalLength + length).toFixed(2));
      categoryMap.set(prod.category, cat);
    }

    lowStockProducts.sort((a, b) => a.availableRolls - b.availableRolls || b.deficit - a.deficit);

    res.json({
      totalProducts: activeProducts.length,
      inactiveProducts: inactiveCount,
      totalAvailableRolls,
      totalAvailableLength: Number(totalAvailableLength.toFixed(2)),
      totalInventoryValue: Number(totalInventoryValue.toFixed(2)),
      totalVendors,
      damagedRollsCount,
      lowStockCount: lowStockProducts.length,
      lowStockProducts,
      recentMovements,
      categorySummary: Array.from(categoryMap.values()).sort(
        (a, b) => b.totalLength - a.totalLength
      ),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
