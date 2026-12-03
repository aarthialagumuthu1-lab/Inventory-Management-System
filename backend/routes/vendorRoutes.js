const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Vendor = require("../models/Vendor");
const StockTransaction = require("../models/StockTransaction");
const Roll = require("../models/Roll");

// GET /api/vendors - List all vendors with purchase summary
router.get("/", async (req, res) => {
  try {
    const { search = "" } = req.query;
    const filter = {};
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: regex }, { code: regex }, { contactPerson: regex }, { city: regex }];
    }

    const vendors = await Vendor.find(filter).sort({ name: 1 }).lean();

    const purchaseStats = await StockTransaction.aggregate([
      { $match: { type: "RECEIPT", vendor: { $ne: null } } },
      {
        $group: {
          _id: "$vendor",
          totalOrders: { $sum: 1 },
          totalRollsPurchased: { $sum: "$quantityRolls" },
          totalLengthPurchased: { $sum: "$lengthDelta" },
          totalSpend: { $sum: "$totalAmount" },
          distinctProducts: { $addToSet: "$product" },
          lastPurchaseDate: { $max: "$createdAt" },
        },
      },
    ]);

    const statsMap = new Map(purchaseStats.map((s) => [String(s._id), s]));

    const enriched = vendors.map((v) => {
      const s = statsMap.get(String(v._id));
      return {
        ...v,
        totalOrders: s ? s.totalOrders : 0,
        totalRollsPurchased: s ? s.totalRollsPurchased : 0,
        totalLengthPurchased: s ? Number(s.totalLengthPurchased.toFixed(2)) : 0,
        totalSpend: s ? Number(s.totalSpend.toFixed(2)) : 0,
        productsSuppliedCount: s ? s.distinctProducts.length : 0,
        lastPurchaseDate: s ? s.lastPurchaseDate : null,
      };
    });

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/vendors/:id - Vendor details with purchase history and products supplied
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid vendor ID" });
    }
    const vendor = await Vendor.findById(req.params.id).lean();
    if (!vendor) {
      return res.status(404).json({ message: "Vendor not found" });
    }

    const purchaseHistory = await StockTransaction.find({
      type: "RECEIPT",
      vendor: vendor._id,
    })
      .populate("product", "name sku category width brand")
      .sort({ createdAt: -1 })
      .lean();

    const productBreakdown = await Roll.aggregate([
      { $match: { vendor: vendor._id } },
      {
        $group: {
          _id: "$product",
          totalRollsSupplied: { $sum: 1 },
          availableRolls: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ["$status", "Available"] }, { $gt: ["$remainingLength", 0] }] },
                1,
                0,
              ],
            },
          },
          totalOriginalLength: { $sum: "$originalLength" },
          totalRemainingLength: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ["$status", "Available"] }, { $gt: ["$remainingLength", 0] }] },
                "$remainingLength",
                0,
              ],
            },
          },
        },
      },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: "$product" },
      { $sort: { "product.name": 1 } },
    ]);

    res.json({
      vendor,
      purchaseHistory,
      productBreakdown,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/vendors - Add a new vendor
router.post("/", async (req, res) => {
  try {
    const { name, code, contactPerson, phone, email, address, city, gstNumber, notes } = req.body;
    if (!name || !code || !contactPerson || !phone || !email) {
      return res.status(400).json({
        message: "Vendor name, code, contact person, phone, and email are required",
      });
    }

    const cleanCode = code.trim().toUpperCase();
    const existing = await Vendor.findOne({ code: cleanCode });
    if (existing) {
      return res.status(409).json({ message: `Vendor code "${cleanCode}" already exists` });
    }

    const vendor = await Vendor.create({
      name,
      code: cleanCode,
      contactPerson,
      phone,
      email,
      address: address || "",
      city: city || "",
      gstNumber: gstNumber || "",
      notes: notes || "",
    });
    res.status(201).json(vendor);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /api/vendors/:id - Update vendor
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid vendor ID" });
    }

    const updates = { ...req.body };
    if (updates.code) {
      updates.code = updates.code.trim().toUpperCase();
      const dup = await Vendor.findOne({ code: updates.code, _id: { $ne: req.params.id } });
      if (dup) {
        return res.status(409).json({ message: `Vendor code "${updates.code}" already exists` });
      }
    }

    const updated = await Vendor.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ message: "Vendor not found" });
    }
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
