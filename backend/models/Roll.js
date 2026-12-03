const mongoose = require("mongoose");

const rollSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      default: null,
      index: true,
    },
    rollId: {
      type: String,
      required: [true, "Unique roll ID is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    originalLength: {
      type: Number,
      required: true,
      min: [0.1, "Original length must be positive"],
    },
    remainingLength: {
      type: Number,
      required: true,
      min: [0, "Remaining length cannot be negative"],
    },
    purchasePrice: {
      type: Number,
      min: [0, "Purchase price cannot be negative"],
      default: 0,
    },
    batchNumber: {
      type: String,
      trim: true,
      default: "",
    },
    invoiceNumber: {
      type: String,
      trim: true,
      default: "",
    },
    location: {
      type: String,
      trim: true,
      default: "Rack A-01",
    },
    status: {
      type: String,
      enum: ["Available", "Depleted", "Damaged", "Unusable"],
      default: "Available",
      index: true,
    },
    damageReason: {
      type: String,
      trim: true,
      default: "",
    },
    receivedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

rollSchema.index({ product: 1, status: 1 });

module.exports = mongoose.model("Roll", rollSchema);
