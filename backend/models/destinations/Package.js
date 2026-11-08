// models/destinations/Package.js
import mongoose from "mongoose";

const ItineraryDetailSchema = new mongoose.Schema({
  day: { type: Number, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  activities: [{ type: String }],
  accommodation: { type: String },
  meals: [{ type: String }],
});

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
    tour: { type: mongoose.Schema.Types.ObjectId, ref: "Tour", required: true },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TourProvider",
      required: true,
    },
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    originalPrice: { type: Number }, // For showing discounts
    duration: { type: String, required: true }, // e.g., "3 Days, 2 Nights"
    maxGroupSize: { type: Number, default: 8 },
    minGroupSize: { type: Number, default: 1 },
    inclusions: [{ type: String }],
    exclusions: [{ type: String }],
    highlights: [{ type: String }],
    difficulty: {
      type: String,
      enum: ["Easy", "Moderate", "Challenging", "Expert"],
      default: "Moderate",
    },
    
    isPopular: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    seasonalAvailability: [{ type: String }], // e.g., ["November", "December", "January"]
    packageDetails: PackageDetailSchema,
    itinerary: [ItineraryDetailSchema],
    departures: [{ type: mongoose.Schema.Types.ObjectId, ref: "TourDeparture" }],
  },
  { timestamps: true }
);

export default mongoose.model("Package", PackageSchema);