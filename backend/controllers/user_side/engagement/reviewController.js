import * as reviewService from '../../../services/user_side/engagement/reviewService.js';
import AppError from '../../../utils/AppError.js';

/**
 * @desc    Get all reviews for a specific tour
 * @route   GET /api/reviews/tour/:tourId
 * @access  Public
 */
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

/**
 * @route   POST /api/reviews
 * @access  Private
 */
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
