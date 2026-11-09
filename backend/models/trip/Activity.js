// Activity.js - UPDATED
import mongoose from 'mongoose';

const ActivitySchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  time: { type: String },
  cost: { type: Number, default: 0 },
  type: { type: String, enum: ['activity', 'meal', 'transport', 'accommodation'] },
  destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination' },
  category: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
  duration: { type: String }, // e.g., "2 hours", "30 minutes"
  rating: { type: Number, min: 1, max: 5, default: 4.0 },
  reviews: { type: Number, default: 0 },
  images: [{ type: String }],
  location: {
    address: String,
    latitude: Number,
    longitude: Number
  },
  tags: [{ type: String }],
  bookingUrl: { type: String },
  difficulty: { type: String, enum: ['Easy', 'Moderate', 'Difficult'] },
  ageRestriction: { type: String }
}, { timestamps: true });

export default mongoose.model('Activity', ActivitySchema);