import mongoose from "mongoose";

// TourDeparture model for the MERN backend.
// A single scheduled date on which a package runs, tracking the seats
// available and the departure status.

const TourDepartureSchema = new mongoose.Schema({
  // Package and tour this departure belongs to
  package: { type: mongoose.Schema.Types.ObjectId, ref: "Package", required: true },
  tour: { type: mongoose.Schema.Types.ObjectId, ref: "Tour", required: true },

  // Scheduled date and remaining seat count
  date: { type: Date, required: true },
  slots_available: { type: Number, required: true },

  // Availability state of the departure
  status: {
    type: String,
    enum: ['available', 'fully_booked', 'cancelled'],
    default: 'available'
  }
});

// Ensure a package can only have one departure per day
TourDepartureSchema.index({ package: 1, date: 1 }, { unique: true });

export default mongoose.model("TourDeparture", TourDepartureSchema);
