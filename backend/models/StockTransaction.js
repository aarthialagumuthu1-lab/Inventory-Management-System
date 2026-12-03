const mongoose = require("mongoose");

const stockTransactionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["RECEIPT", "CUT", "ADJUSTMENT"],
      required: true,
      index: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    roll: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Roll",
      default: null,
    },
    rolls: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Roll",
      },
    ],
    rollIds: [
      {
        type: String,
      },
    ],
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      default: null,
      index: true,
    },
    quantityRolls: {
      type: Number,
      default: 1,
    },
    lengthDelta: {
      type: Number,
      required: true,
    },
    lengthBefore: {
      type: Number,
      default: null,
    },
    lengthAfter: {
      type: Number,
      default: null,
    },
    unitPrice: {
      type: Number,
      default: 0,
    },
    totalAmount: {
      type: Number,
      default: 0,
    },
    invoiceNumber: {
      type: String,
      trim: true,
      default: "",
    },
    jobReference: {
      type: String,
      trim: true,
      default: "",
    },
    performedBy: {
      type: String,
      trim: true,
      default: "Operations Staff",
    },
    reason: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

stockTransactionSchema.index({ createdAt: -1 });

module.exports = mongoose.model("StockTransaction", stockTransactionSchema);
