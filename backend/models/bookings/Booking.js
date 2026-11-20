import mongoose from "mongoose";

// Booking model for the MERN backend.
// Stores a ticket purchase made by a user for a scheduled tour departure,
// together with payment reference and lifecycle status used by the payment flow.

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

  // Contact details captured for the person making the booking
  name: { type: String },
  phone: { type: String },
  email: { type: String },

  // Trip selection and pricing details
  departure: { type: mongoose.Schema.Types.ObjectId, ref: "TourDeparture", required: true },
  duration: { type: String },
  travelers: { type: Number, required: true },
  ticketType: { type: String, enum: ["Adult", "Student", "Child"], required: true },
  totalAmount: { type: Number, required: true },
  tx_ref: { type: String, required: true },

  // Payment lifecycle of the booking
  status: { type: String, enum: ["pending", "paid", "failed", "refund_requested", "refunded"], default: "pending" },
  paidAt: { type: Date },
  refundRequestedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

// Enforce uniqueness at the database level to prevent double processing
bookingSchema.index({ tx_ref: 1 }, { unique: true });

const Booking = mongoose.model("Booking", bookingSchema);
export default Booking;
