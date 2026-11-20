// This file defines the Itinerary model, which lets a user build and save a
// personal travel plan. An itinerary groups all of its days, and each day can
// hold activities, packages, accommodation, and transportation details.

import mongoose from "mongoose";

// Schema that describes a full saved itinerary belonging to one user.
const ItinerarySchema = new mongoose.Schema({
  name: { type: String, required: true, default: "My Itinerary" },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  destinations: [{ type: mongoose.Schema.Types.ObjectId, ref: "Destination" }],
  tours: [{ type: mongoose.Schema.Types.ObjectId, ref: "Tour" }],
  startDate: { type: Date },
  endDate: { type: Date },
  travelers: { type: Number, default: 1 },
  totalCost: { type: Number, default: 0 },
  status: { type: String, enum: ["draft", "planned", "booked", "completed"], default: "planned" },
  isActive: { type: Boolean, default: true },
  interests: [{ type: String, lowercase: true }],
  isPublic: { type: Boolean, default: false },
  shareId: { type: String, unique: true, sparse: true },
  budget: { type: Number, default: 0 },
  // Plan for each day, holding its activities and supporting details.
  days: [{
    day: Number,
    date: { type: Date },
    destination: { type: mongoose.Schema.Types.ObjectId, ref: "Destination" },
    activities: [{
      name: { type: String, required: true },
      time: { type: String },
      cost: { type: Number, default: 0 },
      type: { type: String, enum: ["activity", "meal", "transport", "accommodation", "cultural"], default: "activity" },
      category: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
      duration: { type: String },
      rating: { type: Number },
      description: { type: String },
    }],
    packages: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Package' }],
    accommodation: {
      name: { type: String },
      cost: { type: Number }
    },
    transportation: {
      type: { type: String },
      cost: { type: Number }
    }
  }]
}, { timestamps: true });

// Lookup index that speeds up finding itineraries by user and name.
ItinerarySchema.index({ user: 1, name: 1 }, { unique: false });

export default mongoose.model("Itinerary", ItinerarySchema);
