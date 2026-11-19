import express from "express";
import { createReview, getTourReviews } from "../../../controllers/user_side/engagement/reviewController.js";
import { authenticate } from "../../../middleware/auth.js";

const router = express.Router();

// @route   POST /api/reviews
// @desc    Create a new review
router.post("/", authenticate, createReview);

// @route   GET /api/reviews/tour/:tourId
// @desc    Get all reviews for a tour
router.get("/tour/:tourId", getTourReviews);

export default router;
