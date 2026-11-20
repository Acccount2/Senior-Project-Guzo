import mongoose from "mongoose";

// Package model for the MERN backend.
// Represents a sellable option built on a tour, bundling pricing, capacity,
// itinerary and departure scheduling into one bookable product.

// Single day entry inside a package itinerary
const ItineraryDetailSchema = new mongoose.Schema({
  day: { type: Number, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  activities: [{ type: String }],
  accommodation: { type: String },
  meals: [{ type: String }],
});

// Operational details shared by the whole package
const PackageDetailSchema = new mongoose.Schema({
  meetingPoint: { type: String },
  startTime: { type: String },
  endTime: { type: String },
  ageRestriction: { type: String },
  fitnessLevel: { type: String },
  weatherConsiderations: { type: String },
  specialRequirements: [{ type: String }],
  cancellationPolicy: { type: String },
  bookingDeadline: { type: String }
});

const PackageSchema = new mongoose.Schema(
  {
    // Relationships to the parent tour and owning provider
    tour: { type: mongoose.Schema.Types.ObjectId, ref: "Tour", required: true },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TourProvider",
      required: true,
    },

    // Core descriptive fields of the package
    name: { type: String, required: true },
    description: { type: String },

    // Pricing shown to the traveller
    price: { type: Number, required: true },
    originalPrice: { type: Number },

    // Duration text and group size limits
    duration: { type: String, required: true },
    maxGroupSize: { type: Number, default: 8 },
    minGroupSize: { type: Number, default: 1 },

    // What the package includes and excludes
    inclusions: [{ type: String }],
    exclusions: [{ type: String }],
    highlights: [{ type: String }],

    // Effort level expected from travellers
    difficulty: {
      type: String,
      enum: ["Easy", "Moderate", "Challenging", "Expert"],
      default: "Moderate",
    },

    // Curation flags used on listings
    isPopular: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },

    // Months in which the package can be booked
    seasonalAvailability: [{ type: String }],

    // Nested operational details and itinerary entries
    packageDetails: PackageDetailSchema,
    itinerary: [ItineraryDetailSchema],

    // Scheduled departures linked to this package
    departures: [{ type: mongoose.Schema.Types.ObjectId, ref: "TourDeparture" }],
  },
  { timestamps: true }
);

export default mongoose.model("Package", PackageSchema);
