import mongoose from "mongoose";

// Category model for the MERN backend.
// Groups tours into broad themes such as Historical or Cultural experiences.

const categorySchema = new mongoose.Schema({
  // Display name of the category, kept unique across all records
  name: { type: String, required: true, unique: true },

  // Optional longer text describing what the category covers
  description: { type: String },

  // Tour provider that owns this category
  provider: { type: mongoose.Schema.Types.ObjectId, ref: "TourProvider", index: true },
}, { timestamps: true });

export default mongoose.model("Category", categorySchema);
