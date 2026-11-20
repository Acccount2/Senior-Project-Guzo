// This file defines the CulturalHeritage model, which describes cultural
// events and experiences such as festivals, heritage sites, and traditional
// crafts. It stores descriptive text, media, an itinerary, practical travel
// information, SEO metadata, and a small set of embedded reviews.

import mongoose from "mongoose";

// Sub schema for a single day inside the itinerary, holding the day label and
// the list of activities planned for that day.
const itineraryDaySchema = new mongoose.Schema({
  day: {
    type: String,
    required: true
  },
  activities: [{
    type: String,
    required: true
  }]
});

// Sub schema for practical travel information shown on the detail page.
const practicalInfoSchema = new mongoose.Schema({
  accommodation: String,
  whatToWear: String,
  photography: String,
  transportation: String,
  bestTimeToVisit: String
});

// Sub schema for a related experience recommendation.
const relatedExperienceSchema = new mongoose.Schema({
  title: String,
  description: String,
  duration: String,
  link: String
});

// Main schema for a cultural heritage entry.
const culturalHeritageSchema = new mongoose.Schema({
  // Basic information
  title: {
    type: String,
    required: true,
    trim: true
  },
  subtitle: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Religious Festival', 'Cultural Experience', 'Culinary Heritage', 'Historical Site', 'Traditional Craft', 'Performing Arts']
  },

  // Location and timing
  season: {
    type: String,
    required: true
  },
  exactDates: [{
    date: String,
    description: String
  }],
  location: {
    type: String,
    required: true
  },
  region: {
    type: String,
    required: true
  },
  coordinates: {
    lat: Number,
    lng: Number
  },
  duration: String,

  // Content
  overview: {
    type: String,
    required: true
  },
  highlights: [String],
  detailedDescription: String,
  culturalSignificance: String,
  historicalContext: String,

  // Media
  images: [{
    url: String,
    caption: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  videos: [{
    url: String,
    caption: String,
    thumbnail: String
  }],
  audioGuide: String,

  // Itinerary
  itinerary: [itineraryDaySchema],

  // Practical information
  practicalInfo: practicalInfoSchema,

  // Related experiences
  relatedExperiences: [relatedExperienceSchema],

  // Search engine metadata
  metaTitle: String,
  metaDescription: String,
  keywords: [String],

  // Ratings and reviews
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  reviews: [{
    user: String,
    rating: Number,
    comment: String,
    date: {
      type: Date,
      default: Date.now
    }
  }],
  reviewCount: {
    type: Number,
    default: 0
  },

  // Administrative fields
  isPublished: {
    type: Boolean,
    default: false
  },
  featured: {
    type: Boolean,
    default: false
  },
  priority: {
    type: Number,
    default: 0
  },
  tags: [String],

  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Hook that refreshes the updatedAt value before the document is saved.
culturalHeritageSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

export default mongoose.model('CulturalHeritage', culturalHeritageSchema);
