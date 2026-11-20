import mongoose from "mongoose";

// Destination model for the MERN backend.
// Describes a place travellers can visit, including its images, region,
// linked location and category, plus rating and search metadata.

const DestinationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    shortDescription: { type: String, required: true },

    // Gallery images with alternative text for accessibility
    images: [
      {
        url: { type: String, required: true },
        alt: { type: String },
      },
    ],

    // Geographic grouping such as a region name, indexed for filtering
    region: { type: String, required: true, index: true },

    // Location record that holds the exact address and coordinates
    location: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Location",
      required: true,
    },

    // Category that classifies this destination
    categories: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    // Aggregated rating values refreshed as reviews arrive
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },

    // Editorial content shown on the destination page
    highlights: [{ type: String }],
    bestTimeToVisit: { type: String },
    features: [{ type: String }],
    tags: [{ type: String }],

    // Curation flags used to promote the destination on listings
    isFeatured: { type: Boolean, default: false },
    featuredOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },

    // Tour provider that owns this destination
    provider: { type: mongoose.Schema.Types.ObjectId, ref: "TourProvider", index: true },
  },
  { timestamps: true }
);

// Text index that powers search across the main descriptive fields
DestinationSchema.index({ name: "text", description: "text", tags: "text" });

export default mongoose.model("Destination", DestinationSchema);
