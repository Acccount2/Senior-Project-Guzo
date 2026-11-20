import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }, // e.g., Historical, Cultural
  description: { type: String }, 
  provider: { type: mongoose.Schema.Types.ObjectId, ref: "TourProvider", index: true },
}, { timestamps: true });

export default mongoose.model("Category", categorySchema);
