import mongoose from "mongoose";

// Location model for the MERN backend.
// Holds the precise address and geographic coordinates for a destination,
// including the region, city and map position.

const locationSchema = new mongoose.Schema({
  address: { type: String },
  region: { type: String },
  city: { type: String },
  latitude: { type: Number },
  longitude: { type: Number },

  // Tour provider that owns this location
  provider: { type: mongoose.Schema.Types.ObjectId, ref: "TourProvider", index: true },
}, { timestamps: true });

export default mongoose.model("Location", locationSchema);
