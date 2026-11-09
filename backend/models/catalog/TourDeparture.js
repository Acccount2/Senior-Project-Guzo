// models/TourDeparture.js
import mongoose from "mongoose";

const TourDepartureSchema = new mongoose.Schema({
  package: { type: mongoose.Schema.Types.ObjectId, ref: "Package", required: true },
  tour: { type: mongoose.Schema.Types.ObjectId, ref: "Tour", required: true },
  date: { type: Date, required: true },
  slots_available: { type: Number, required: true },
  status: {
    type: String,
    enum: ['available', 'fully_booked', 'cancelled'],
    default: 'available'
  }
});

// Create a compound index to ensure a package can only have one departure per day.
TourDepartureSchema.index({ package: 1, date: 1 }, { unique: true });

export default mongoose.model("TourDeparture", TourDepartureSchema);
