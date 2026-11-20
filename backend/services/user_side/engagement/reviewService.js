// Review service for the engagement area.
// It exposes the reviews written for a tour and stores new review documents
// after confirming that the related tour exists.

import Review from "../../../models/engagement/Review.js";
import Tour from "../../../models/catalog/Tour.js";
import AppError from "../../../utils/AppError.js";

// Returns every review for a tour with the author name and avatar populated.
export const getTourReviews = async (tourId) => {
  const reviews = await Review.find({ tour: tourId }).populate("user", "firstName lastName avatar");
  return reviews;
};

// Creates a review for a tour and returns the stored document.
// Throws an AppError when the referenced tour does not exist.
export const createReview = async ({ tourId, rating, comment, userId }) => {
  // Confirm the tour exists before writing the review
  const tour = await Tour.findById(tourId);
  if (!tour) {
    throw new AppError("Tour not found", 404);
  }

  // Persist the new review with the tour, the author, the rating and the comment
  const review = await Review.create({
    tour: tourId,
    user: userId,
    rating,
    comment,
  });

  return review;
};
