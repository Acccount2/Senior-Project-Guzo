import mongoose from "mongoose";

const locationSchema = new mongoose.Schema({
  address: { type: String }, // e.g., Amhara, Oromia
  region: { type: String }, // e.g., Bahir Dar, Addis Ababa
  city: { type: String },
  latitude: { type: Number }, 
  longitude: { type: Number },
  provider: { type: mongoose.Schema.Types.ObjectId, ref: "TourProvider", index: true },
}, { timestamps: true });

export default mongoose.model("Location", locationSchema);
