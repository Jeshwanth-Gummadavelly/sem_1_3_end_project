import { Router } from "express";
import { getDescriptionBySku, getReviews, createReview } from "../controllers/descriptionController.js";

const router = Router();

router.get("/by-sku/:sku", getDescriptionBySku);
router.get("/reviews/:productId", getReviews);
router.post("/reviews", createReview);

export default router;

