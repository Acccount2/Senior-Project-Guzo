import mongoose from "mongoose";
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

const practicalInfoSchema = new mongoose.Schema({
  accommodation: String,
  whatToWear: String,
  photography: String,
  transportation: String,
  bestTimeToVisit: String
});

const relatedExperienceSchema = new mongoose.Schema({
  title: String,
  description: String,
  duration: String,
  link: String
});

const culturalHeritageSchema = new mongoose.Schema({
  // Basic Information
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
  
  // Location & Timing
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
  
  // Practical Information
  practicalInfo: practicalInfoSchema,
  
  // Related Experiences
  relatedExperiences: [relatedExperienceSchema],
  
  // SEO & Metadata
  metaTitle: String,
  metaDescription: String,
  keywords: [String],
  
  // Ratings & Reviews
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
  
  // Administrative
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

// Update the updatedAt field before saving
culturalHeritageSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

export default mongoose.model('CulturalHeritage', culturalHeritageSchema);