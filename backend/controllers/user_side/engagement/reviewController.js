// Review controller for the user side engagement module.
// It exposes handlers for listing the reviews of a tour and for submitting a
// new review by an authenticated user. The controller delegates to the review
// service and maps AppError instances to HTTP responses.

import * as reviewService from '../../../services/user_side/engagement/reviewService.js';
import AppError from '../../../utils/AppError.js';

// Return every review that belongs to the tour in the route parameters.
export const getTourReviews = async (req, res) => {
  try {
    const data = await reviewService.getTourReviews(req.params.tourId);
    res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: "Failed to fetch reviews.", error: error.message });
  }
};

// Submit a new review for a tour on behalf of the authenticated user.
export const createReview = async (req, res) => {
  const { tourId, rating, comment } = req.body;
  const userId = req.user.id;

  try {
    const data = await reviewService.createReview({ tourId, rating, comment, userId });

    res.status(201).json({ success: true, data, message: "Review submitted successfully." });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: "Failed to submit review.", error: error.message });
  }
};
