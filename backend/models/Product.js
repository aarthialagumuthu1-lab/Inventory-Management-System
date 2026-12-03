const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    sku: {
      type: String,
      required: [true, "SKU is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    width: {
      type: Number,
      required: [true, "Width (mm) is required"],
      min: [1, "Width must be greater than 0"],
    },
    thickness: {
      type: Number,
      required: [true, "Thickness (mm) is required"],
      min: [0.01, "Thickness must be greater than 0"],
    },
    brand: {
      type: String,
      required: [true, "Brand/Manufacturer is required"],
      trim: true,
    },
    standardRollLength: {
      type: Number,
      required: [true, "Standard roll length (m) is required"],
      min: [1, "Standard roll length must be at least 1 metre"],
    },
    purchasePrice: {
      type: Number,
      required: [true, "Purchase price is required"],
      min: [0, "Purchase price cannot be negative"],
      default: 0,
    },
    sellingPrice: {
      type: Number,
      required: [true, "Selling price is required"],
      min: [0, "Selling price cannot be negative"],
      default: 0,
    },
    minStockLevel: {
      type: Number,
      required: true,
      min: [0, "Minimum stock level cannot be negative"],
      default: 5,
    },
    application: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

productSchema.index({ name: "text", sku: "text", category: "text", brand: "text" });
productSchema.index({ category: 1, isActive: 1 });

module.exports = mongoose.model("Product", productSchema);
