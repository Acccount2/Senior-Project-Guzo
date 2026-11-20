// models/destinations/Destination.js
import mongoose from "mongoose";

const DestinationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    shortDescription: { type: String, required: true },
    images: [
      {
        url: { type: String, required: true },
        alt: { type: String },
      },
    ],
    region: { type: String, required: true, index: true },
    location: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Location",
      required: true,
    },
   categories: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
        required: true,
      },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    highlights: [{ type: String }],
    bestTimeToVisit: { type: String },
    features: [{ type: String }],
    tags: [{ type: String }],
    isFeatured: { type: Boolean, default: false },
    featuredOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: "TourProvider", index: true },
  },
  { timestamps: true }
);

DestinationSchema.index({ name: "text", description: "text", tags: "text" });

export default mongoose.model("Destination", DestinationSchema);