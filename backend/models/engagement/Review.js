// This file defines the Review model for user feedback on tours. Each review
// links to one tour and one user, stores a numeric rating between one and
// five, and an optional written comment. Static helpers recalculate the
// average rating and review count for the tour and its parent destination
// whenever a review is saved or removed.

import mongoose from "mongoose";
import Tour from "../catalog/Tour.js";
import TourProvider from "../catalog/TourProvider.js";

// Schema that describes every field stored for a single review.
const reviewSchema = new mongoose.Schema(
  {
    tour: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tour",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

// Static method that recalculates the average rating and review count for the
// given tour and then refreshes the parent destination totals.
reviewSchema.statics.calculateAverageRating = async function (tourId) {
  const stats = await this.aggregate([
    { $match: { tour: tourId } },
    {
      $group: {
        _id: "$tour",
        reviewCount: { $sum: 1 },
        ratingAvg: { $avg: "$rating" },
      },
    },
  ]);

  try {
    const tour = await Tour.findByIdAndUpdate(tourId, {
      reviewCount: stats.length > 0 ? stats[0].reviewCount : 0,
      rating: stats.length > 0 ? stats[0].ratingAvg : 0,
    });

    // Once the tour totals are updated, refresh the destination totals too.
    if (tour) {
      await Tour.calculateAverageRating(tour.destination);
    }
  } catch (err) {
    console.error("Error updating tour average rating:", err);
  }
};

// Hook that refreshes the average rating after a review is saved.
reviewSchema.post("save", function () {
  this.constructor.calculateAverageRating(this.tour);
});

// Hook that refreshes the average rating after a review is removed.
reviewSchema.post("remove", function () {
  this.constructor.calculateAverageRating(this.tour);
});

export default mongoose.model("Review", reviewSchema);
