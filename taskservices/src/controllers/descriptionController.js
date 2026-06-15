import { ProductDescription } from "../models/ProductDescription.js";
import { ProductReview } from "../models/ProductReview.js";

export async function getDescriptionBySku(req, res) {
  const description = await ProductDescription.findOne({ sku: req.params.sku }).lean();
  if (!description) {
    return res.status(404).json({ message: "Product description not found" });
  }
  return res.json(description);
}

export async function getReviews(req, res) {
  try {
    const reviews = await ProductReview.find({ productId: parseInt(req.params.productId) })
      .sort({ createdAt: -1 })
      .lean();
    return res.json(reviews);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

export async function createReview(req, res) {
  try {
    const { productId, userName, userEmail, rating, comment } = req.body;
    if (!productId || !userName || !userEmail || !rating || !comment) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const review = new ProductReview({
      productId: parseInt(productId),
      userName,
      userEmail,
      rating: parseInt(rating),
      comment
    });
    await review.save();
    return res.status(201).json(review);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

