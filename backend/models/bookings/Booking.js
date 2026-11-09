import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

  name: { type: String }, // full name (first + last)
  phone: { type: String },
  email: { type: String },

  departure: { type: mongoose.Schema.Types.ObjectId, ref: "TourDeparture", required: true },
  duration: { type: String },
  travelers: { type: Number, required: true },
  ticketType: { type: String, enum: ["Adult", "Student", "Child"], required: true },
  totalAmount: { type: Number, required: true }, // ETB
  tx_ref: { type: String, required: true },
  status: { type: String, enum: ["pending", "paid", "failed", "refund_requested", "refunded"], default: "pending" },
  paidAt: { type: Date },
  refundRequestedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

// Enforce uniqueness at the database level to prevent double processing
bookingSchema.index({ tx_ref: 1 }, { unique: true });

const Booking = mongoose.model("Booking", bookingSchema);
export default Booking;
