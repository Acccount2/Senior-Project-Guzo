import Review from "../../../models/engagement/Review.js";
import Tour from "../../../models/catalog/Tour.js";
import AppError from "../../../utils/AppError.js";

// Get all reviews for a specific tour
export const getTourReviews = async (tourId) => {
  const reviews = await Review.find({ tour: tourId }).populate("user", "firstName lastName avatar");
  return reviews;
};

// Create a new review for a tour
export const createReview = async ({ tourId, rating, comment, userId }) => {
  // 1. Find the tour
  const tour = await Tour.findById(tourId);
  if (!tour) {
    throw new AppError("Tour not found", 404);
  }

  // Create and save the new review
  const review = await Review.create({
    tour: tourId,
    user: userId,
    rating,
    comment,
  });

  return review;
};
