// Review routes for tours.
// Signed in users can post a review and anyone can read the reviews for a tour.

import express from "express";
import { createReview, getTourReviews } from "../../../controllers/user_side/engagement/reviewController.js";
import { authenticate } from "../../../middleware/auth.js";

const router = express.Router();

// Create a new review for a tour.
router.post("/", authenticate, createReview);

// List all reviews that belong to the given tour.
router.get("/tour/:tourId", getTourReviews);

export default router;
