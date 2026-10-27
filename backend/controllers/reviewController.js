import Review from "../models/Review.js";
import Tour from "../models/Destinations/Tour.js";
import mongoose from "mongoose";

/**
 * @route   POST /api/reviews
 * @access  Private
 */
export const createReview = async (req, res) => {
  const { tourId, rating, comment } = req.body;
  const userId = req.user.id;

  try {
    // 1. Find the tour
    const tour = await Tour.findById(tourId);
    if (!tour) {
      return res.status(404).json({ success: false, message: "Tour not found" });
    }

    // Create and save the new review
    const review = await Review.create({
      tour: tourId,
      user: userId,
      rating,
      comment,
    });

    res.status(201).json({ success: true, data: review, message: "Review submitted successfully." });
  } catch (error) {
    res.status(400).json({ success: false, message: "Failed to submit review.", error: error.message });
  }
};

/**
 * @desc    Get all reviews for a specific tour
 * @route   GET /api/reviews/tour/:tourId
 * @access  Public
 */
export const getTourReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ tour: req.params.tourId }).populate("user", "firstName lastName avatar");
    res.status(200).json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch reviews.", error: error.message });
  }
};