// models/destinations/Tour.js
import mongoose from "mongoose";
import Destination from "./Destination.js";

const TourSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Destination",
      required: true,
    },
    description: { type: String, required: true },
    images: [
      {
        url: { type: String, required: true },
        alt: { type: String },
      },
    ],
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    reviews: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Review",
      },
    ],
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    isFeatured: { type: Boolean, default: false },
    featuredOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: "TourProvider", index: true },
  },
  { timestamps: true }
);

// Static method to calculate the average rating for a Destination
TourSchema.statics.calculateAverageRating = async function (destinationId) {
  if (!destinationId) return;

  const stats = await this.aggregate([
    {
      $match: { destination: destinationId, rating: { $gt: 0 } },
    },
    {
      $group: {
        _id: "$destination",
        ratingCount: { $sum: "$reviewCount" },
        ratingAvg: { $avg: "$rating" },
      },
    },
  ]);

  try {
    const update = stats.length > 0 ? { ratingCount: stats[0].ratingCount, ratingAvg: stats[0].ratingAvg } : { ratingCount: 0, ratingAvg: 0 };
    await Destination.findByIdAndUpdate(destinationId, update);
  } catch (err) {
    console.error("Error updating destination average rating:", err);
  }
};

export default mongoose.model("Tour", TourSchema);