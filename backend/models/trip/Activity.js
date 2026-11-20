// This file defines the Activity model, which represents a single bookable or
// schedulable thing a traveler can do, such as a tour stop, meal, or transfer.
// It stores basic details, pricing, location, and classification used across
// itineraries and destination pages.

import mongoose from 'mongoose';

// Schema that describes one activity record.
const ActivitySchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  time: { type: String },
  cost: { type: Number, default: 0 },
  type: { type: String, enum: ['activity', 'meal', 'transport', 'accommodation'] },
  destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination' },
  category: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
  // Human readable length such as a couple of hours or about thirty minutes.
  duration: { type: String },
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
