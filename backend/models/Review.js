import mongoose from "mongoose";
import Tour from "./destinations/Tour.js";
import TourProvider from "./destinations/TourProvider.js";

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

// Static method to calculate average rating for a tour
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

    // After updating the tour, update the parent destination's average rating
    if (tour) {
      await Tour.calculateAverageRating(tour.destination);
    }
  } catch (err) {
    console.error("Error updating tour average rating:", err);
  }
};

// Call the average rating calculator after saving a review
reviewSchema.post("save", function () {
  this.constructor.calculateAverageRating(this.tour);
});

// Also update when a review is removed
reviewSchema.post("remove", function () {
  this.constructor.calculateAverageRating(this.tour);
});

export default mongoose.model("Review", reviewSchema);