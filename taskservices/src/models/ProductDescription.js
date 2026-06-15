import mongoose from "mongoose";

const productDescriptionSchema = new mongoose.Schema(
  {
    productId: { type: Number, required: true, index: true, unique: true },
    sku: { type: String, required: true, index: true, unique: true },
    headline: { type: String, required: true },
    longDescription: { type: String, required: true },
    useCases: [{ type: String }],
    keywords: [{ type: String }],
    specs: {
      type: Map,
      of: String,
      default: {}
    },
    embedding: { type: [Number], default: [] }
  },
  { timestamps: true }
);

export const ProductDescription = mongoose.model("ProductDescription", productDescriptionSchema);

