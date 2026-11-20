// This file defines the Testimonial model, which stores customer stories and
// reviews that can be featured on the site. Each entry links to a user and
// optionally to a booking, and can carry an extra block with the full
// experience details such as photos, tips, and accommodation.

import mongoose from 'mongoose';

// Schema that describes an approved or pending customer testimonial.
const testimonialSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  location: {
    type: String,
  },
  // Link to the stored avatar image for this user.
  avatar: {
    type: String,
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  title: {
    type: String,
    required: true,
  },
  text: {
    type: String,
    required: true,
    maxlength: 500,
  },
  // Name of the tour or trip this testimonial refers to.
  trip: {
    type: String,
    required: true,
  },
  // Optional link back to the booking that produced this testimonial.
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
  },
  // Extended review content that a detailed story page can display.
  fullExperience: {
    duration: String,
    highlights: [String],
    photos: [{
      url: String,
      alt: String,
    }],
    detailedReview: String,
    travelerTips: String,
    accommodation: String,
    groupSize: String,
  },
  // Moderation state controlled by the admin team.
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  // Internal notes kept for admin reference only.
  adminNotes: String,
}, {
  timestamps: true,
});

export default mongoose.model('Testimonial', testimonialSchema);
