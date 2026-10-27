import mongoose from 'mongoose';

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
  avatar: {
    type: String, // URL to user's avatar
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
  trip: {
    type: String, // Name of the tour/trip
    required: true,
  },
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking', // Link to the actual booking
  },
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
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  adminNotes: String, // For internal admin feedback
}, {
  timestamps: true,
});

export default mongoose.model('Testimonial', testimonialSchema);