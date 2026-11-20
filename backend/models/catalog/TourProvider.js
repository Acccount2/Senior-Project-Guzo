import mongoose from "mongoose";

// TourProvider model for the MERN backend.
// A registered tour company that owns catalog records, holding its business
// identity, contact details, verification state and aggregate rating.

const TourProviderSchema = new mongoose.Schema({
  // Business identity of the provider
  companyName: { type: String, required: true },
  businessRegistrationNumber: { type: String, required: true, unique: true },

  // Primary contact person for the company
  contactPerson: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true }
  },

  // Registered business address of the company
  businessAddress: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    country: { type: String, required: true },
    zipCode: { type: String, required: true }
  },

  // Public profile information shown to travellers
  website: { type: String },
  yearsInBusiness: { type: Number },
  specialties: [{ type: String }],
  certifications: [{ type: String }],
  description: { type: String },
  logo: { type: String },

  // User account linked to this provider
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

  // Verification and visibility flags
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },

  // Aggregate rating values refreshed as reviews arrive
  rating: { type: Number, min: 0, max: 5, default: 0 },
  reviewCount: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model("TourProvider", TourProviderSchema);
