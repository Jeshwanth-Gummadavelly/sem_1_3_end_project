import mongoose from "mongoose";

const productReviewSchema = new mongoose.Schema(
  {
    productId: { type: Number, required: true, index: true },
    userName: { type: String, required: true },
    userEmail: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true }
  },
  { timestamps: true }
);

export const ProductReview = mongoose.model("ProductReview", productReviewSchema);
