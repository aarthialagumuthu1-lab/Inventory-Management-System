const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Roll = require("../models/Roll");
const Product = require("../models/Product");
const Vendor = require("../models/Vendor");
const StockTransaction = require("../models/StockTransaction");

// Helper to generate unique roll IDs
async function generateUniqueRollIds(sku, count) {
  const cleanSku = sku.replace(/[^A-Z0-9]/gi, "").toUpperCase().slice(0, 10);
  const existingCount = await Roll.countDocuments({
    rollId: { $regex: `^RL-${cleanSku}-` },
  });
  const stamp = Date.now().toString(36).toUpperCase().slice(-4);
  const ids = [];
  for (let i = 1; i <= count; i++) {
    const seq = String(existingCount + i).padStart(4, "0");
    ids.push(`RL-${cleanSku}-${stamp}-${seq}`);
  }
  return ids;
}

// GET /api/rolls - List rolls with optional filters
router.get("/", async (req, res) => {
  try {
    const { productId, status, vendorId, search = "", limit = "200" } = req.query;
    const filter = {};

    if (productId && mongoose.Types.ObjectId.isValid(productId)) {
      filter.product = productId;
    }
    if (status && status !== "All") {
      filter.status = status;
    }
    if (vendorId && mongoose.Types.ObjectId.isValid(vendorId)) {
      filter.vendor = vendorId;
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ rollId: regex }, { batchNumber: regex }, { invoiceNumber: regex }];
    }

    const rolls = await Roll.find(filter)
      .populate("product", "name sku category width thickness brand standardRollLength purchasePrice")
      .populate("vendor", "name code")
      .sort({ status: 1, remainingLength: 1, createdAt: -1 })
      .limit(Math.min(500, parseInt(limit, 10) || 200))
      .lean();

    res.json(rolls);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/rolls/receive - Receive new stock (1 or many rolls) with vendor & purchase details
router.post("/receive", async (req, res) => {
  try {
    const {
      productId,
      vendorId,
      quantity,
      lengthPerRoll,
      purchasePrice,
      invoiceNumber = "",
      batchNumber = "",
      location = "Rack A-01",
      performedBy = "Operations Staff",
      notes = "",
    } = req.body;

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Valid product selection is required" });
    }
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Selected product not found" });
    }
    if (!product.isActive) {
      return res.status(400).json({ message: "Cannot receive stock for a deactivated product" });
    }

    const qty = parseInt(quantity, 10);
    if (!Number.isInteger(qty) || qty < 1 || qty > 500) {
      return res.status(400).json({ message: "Number of rolls must be an integer between 1 and 500" });
    }

    const rollLength = Number(lengthPerRoll || product.standardRollLength);
    if (!Number.isFinite(rollLength) || rollLength <= 0) {
      return res.status(400).json({ message: "Length per roll must be greater than 0" });
    }

    let vendorDoc = null;
    if (vendorId) {
      if (!mongoose.Types.ObjectId.isValid(vendorId)) {
        return res.status(400).json({ message: "Invalid vendor selected" });
      }
      vendorDoc = await Vendor.findById(vendorId);
      if (!vendorDoc) {
        return res.status(404).json({ message: "Selected vendor not found" });
      }
    } else {
      return res.status(400).json({ message: "Vendor selection is required for stock receipts" });
    }

    const unitCost =
      purchasePrice !== undefined && purchasePrice !== ""
        ? Number(purchasePrice)
        : Number(product.purchasePrice || 0);
    if (!Number.isFinite(unitCost) || unitCost < 0) {
      return res.status(400).json({ message: "Purchase price cannot be negative" });
    }

    const rollIds = await generateUniqueRollIds(product.sku, qty);
    const rollDocs = rollIds.map((rollId) => ({
      product: product._id,
      vendor: vendorDoc._id,
      rollId,
      originalLength: rollLength,
      remainingLength: rollLength,
      purchasePrice: unitCost,
      batchNumber: batchNumber.trim() || `BATCH-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}`,
      invoiceNumber: invoiceNumber.trim(),
      location: location.trim() || "Rack A-01",
      status: "Available",
      receivedAt: new Date(),
    }));

    const createdRolls = await Roll.insertMany(rollDocs);
    const totalLength = Number((qty * rollLength).toFixed(2));
    const totalAmount = Number((qty * unitCost).toFixed(2));

    const transaction = await StockTransaction.create({
      type: "RECEIPT",
      product: product._id,
      rolls: createdRolls.map((r) => r._id),
      rollIds,
      vendor: vendorDoc._id,
      quantityRolls: qty,
      lengthDelta: totalLength,
      unitPrice: unitCost,
      totalAmount,
      invoiceNumber: invoiceNumber.trim(),
      performedBy: performedBy.trim() || "Operations Staff",
      reason: notes.trim() || `Received ${qty} roll(s) of ${rollLength}m each from ${vendorDoc.name}`,
    });

    res.status(201).json({
      message: `Successfully added ${qty} roll(s) (${totalLength}m total)`,
      rolls: createdRolls,
      transaction,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// POST /api/rolls/cut - Cut specific length from an individual available roll
router.post("/cut", async (req, res) => {
  try {
    const {
      rollId,
      cutLength,
      jobReference = "",
      performedBy = "Operations Staff",
      notes = "",
    } = req.body;

    if (!rollId) {
      return res.status(400).json({ message: "Roll selection is required" });
    }

    const cutNum = Number(cutLength);
    if (!Number.isFinite(cutNum) || cutNum <= 0) {
      return res.status(400).json({ message: "Cutting length must be greater than 0 metres" });
    }

    const rollQuery = mongoose.Types.ObjectId.isValid(rollId)
      ? { _id: rollId }
      : { rollId: String(rollId).trim().toUpperCase() };

    const roll = await Roll.findOne(rollQuery).populate("product", "name sku isActive");
    if (!roll) {
      return res.status(404).json({ message: "Selected roll not found" });
    }
    if (roll.product && roll.product.isActive === false) {
      return res.status(400).json({ message: "Cannot cut from a deactivated product" });
    }
    if (roll.status !== "Available" || roll.remainingLength <= 0) {
      return res.status(400).json({
        message: `Roll ${roll.rollId} is not available for cutting (status: ${roll.status})`,
      });
    }
    if (cutNum > roll.remainingLength) {
      return res.status(400).json({
        message: `Cannot cut ${cutNum}m: exceeds available roll length (${roll.remainingLength}m)`,
      });
    }

    const lengthBefore = roll.remainingLength;
    const lengthAfter = Number((lengthBefore - cutNum).toFixed(2));

    roll.remainingLength = lengthAfter;
    if (lengthAfter === 0) {
      roll.status = "Depleted";
    }
    await roll.save();

    const transaction = await StockTransaction.create({
      type: "CUT",
      product: roll.product._id || roll.product,
      roll: roll._id,
      rollIds: [roll.rollId],
      vendor: roll.vendor,
      quantityRolls: 1,
      lengthDelta: -cutNum,
      lengthBefore,
      lengthAfter,
      jobReference: jobReference.trim(),
      performedBy: performedBy.trim() || "Operations Staff",
      reason:
        notes.trim() ||
        `Cut ${cutNum}m from roll ${roll.rollId} (${lengthBefore}m -> ${lengthAfter}m)`,
    });

    res.json({
      message: `Cut ${cutNum}m from ${roll.rollId}. Remaining: ${lengthAfter}m`,
      roll,
      transaction,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PATCH /api/rolls/:id/adjust - Mark roll Damaged/Unusable or adjust length
router.patch("/:id/adjust", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid roll ID" });
    }

    const { action, newLength, reason = "", performedBy = "Operations Staff" } = req.body;
    const roll = await Roll.findById(req.params.id);
    if (!roll) {
      return res.status(404).json({ message: "Roll not found" });
    }

    if (action === "DAMAGED" || action === "UNUSABLE") {
      if (roll.status === "Damaged" || roll.status === "Unusable") {
        return res.status(400).json({ message: `Roll is already marked as ${roll.status}` });
      }
      if (!reason.trim()) {
        return res.status(400).json({ message: "Please provide a reason for marking roll damaged/unusable" });
      }

      const lengthBefore = roll.remainingLength;
      roll.status = action === "DAMAGED" ? "Damaged" : "Unusable";
      roll.damageReason = reason.trim();
      await roll.save();

      const transaction = await StockTransaction.create({
        type: "ADJUSTMENT",
        product: roll.product,
        roll: roll._id,
        rollIds: [roll.rollId],
        vendor: roll.vendor,
        quantityRolls: 1,
        lengthDelta: -lengthBefore,
        lengthBefore,
        lengthAfter: 0,
        performedBy: performedBy.trim() || "Operations Staff",
        reason: `Marked ${roll.status}: ${reason.trim()}`,
      });

      return res.json({
        message: `Roll ${roll.rollId} marked ${roll.status} and excluded from available inventory`,
        roll,
        transaction,
      });
    }

    if (action === "ADJUST_LENGTH") {
      const targetLen = Number(newLength);
      if (!Number.isFinite(targetLen) || targetLen < 0 || targetLen > roll.originalLength) {
        return res.status(400).json({
          message: `Adjusted length must be between 0 and original length (${roll.originalLength}m)`,
        });
      }
      const lengthBefore = roll.remainingLength;
      const delta = Number((targetLen - lengthBefore).toFixed(2));
      roll.remainingLength = targetLen;
      roll.status = targetLen === 0 ? "Depleted" : "Available";
      await roll.save();

      const transaction = await StockTransaction.create({
        type: "ADJUSTMENT",
        product: roll.product,
        roll: roll._id,
        rollIds: [roll.rollId],
        vendor: roll.vendor,
        quantityRolls: 1,
        lengthDelta: delta,
        lengthBefore,
        lengthAfter: targetLen,
        performedBy: performedBy.trim() || "Operations Staff",
        reason: reason.trim() || `Manual length adjustment (${lengthBefore}m -> ${targetLen}m)`,
      });

      return res.json({
        message: `Roll ${roll.rollId} length adjusted to ${targetLen}m`,
        roll,
        transaction,
      });
    }

    res.status(400).json({ message: "Invalid adjustment action" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
