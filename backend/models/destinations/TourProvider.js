// models/TourProvider.js
import mongoose from "mongoose";

const TourProviderSchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  businessRegistrationNumber: { type: String, required: true, unique: true },
  contactPerson: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true }
  },
  businessAddress: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    country: { type: String, required: true },
    zipCode: { type: String, required: true }
  },
  website: { type: String },
  yearsInBusiness: { type: Number },
  specialties: [{ type: String }],
  certifications: [{ type: String }],
  description: { type: String },
  logo: { type: String },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  rating: { type: Number, min: 0, max: 5, default: 0 },
  reviewCount: { type: Number, default: 0 },
  // createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true } // Admin who created this provider
}, { timestamps: true });

export default mongoose.model("TourProvider", TourProviderSchema);
