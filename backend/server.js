import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import passport from "passport";
import setupPassport from "./config/passport.js";
import createDefaultAdmin from './scripts/createAdmin.js';

dotenv.config();

// Import routes
import stripeRoutes from "./routes/user_side/payments/stripeRoutes.js";
import chapaRoutes from "./routes/user_side/payments/chapaRoutes.js";
import destinationRoutes from './routes/user_side/catalog/destinations.js';
import adminDestinationWriteRoutes from './routes/admin_side/catalog/destinations.js';
import categoryRoutes from './routes/user_side/catalog/categories.js';
import adminCategoryWriteRoutes from './routes/admin_side/catalog/categories.js';
import locationRoutes from './routes/user_side/catalog/locations.js';
import adminLocationWriteRoutes from './routes/admin_side/catalog/locations.js';
import tourRoutes from './routes/user_side/catalog/tours.js';
//admin routes
import adminDestinationsRoutes from './routes/admin_side/catalog/adminDestinations.js';
import adminUsersRoutes from './routes/admin_side/users/adminUsers.js';
import dashboardRoutes from './routes/admin_side/statistics/dashboardRoutes.js';
import authRoutes from './routes/user_side/users/auth.js';
import tourProvidersRoutes from './routes/admin_side/providers/tourProviders.js';
import adminToursRoutes from './routes/admin_side/catalog/adminTours.js';
import analyticsRoutes from './routes/admin_side/statistics/analytics.js';
import bookingsRoutes from './routes/user_side/bookings/bookings.js';
import adminBookingsRoutes from './routes/admin_side/bookings/bookings.js';
import { errorHandler } from './middleware/errorHandler.js';
import aiChatRoutes from './routes/user_side/aiChat.js';
import culturalHeritagePublicRoutes from './routes/user_side/heritage/culturalHeritagePublicRoutes.js';
import culturalHeritageAdminRoutes from './routes/admin_side/heritage/culturalHeritageAdminRoutes.js';
import packageRoutes from './routes/user_side/catalog/packages.js';
import adminPackageRoutes from './routes/admin_side/catalog/packages.js';
import tourDepartureRoutes from './routes/user_side/catalog/tourDepartures.js';
import adminTourDepartureRoutes from './routes/admin_side/catalog/tourDepartures.js';
import providerRoutes from './routes/admin_side/providers/provider.js'; // Import new provider routes
import itineraryRoutes from './routes/user_side/trip/itineraries.js';
import activityRoutes from './routes/user_side/trip/activities.js';
import reviewRoutes from './routes/user_side/engagement/reviews.js'; // Import review routes
import testimonialRoutes from './routes/user_side/engagement/testimonials.js'; // Import testimonial routes
import adminTestimonialRoutes from './routes/admin_side/engagement/testimonials.js';
// provider routes
import providerCategoryRoutes from './routes/provider_side/catalog/categories.js';
import providerLocationRoutes from './routes/provider_side/catalog/locations.js';
import providerDestinationRoutes from './routes/provider_side/catalog/destinations.js';
import providerTourRoutes from './routes/provider_side/catalog/tours.js';
import providerPackageRoutes from './routes/provider_side/catalog/packages.js';
import providerTestimonialRoutes from './routes/provider_side/engagement/testimonials.js';
import providerStatsRoutes from './routes/provider_side/statistics/stats.js';
import providerProfileRoutes from './routes/provider_side/profile.js';

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ------------------- Middleware Configuration -------------------

// CORS middleware
app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = [
        "http://localhost:5173",
        "http://localhost:5175",
        "https://exploreethiopiaapp.netlify.app",
        "https://exploreproject.vercel.app"
      ];

      // Allow requests with no origin (like mobile apps or curl requests) and from deploy previews
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  })
);

// Security middleware (Helmet, Morgan, Rate Limiting) should go first
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // Increase the limit to allow more requests
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Mount Stripe webhook BEFORE general body parsing to preserve raw body
app.use("/api/payments/stripe/webhook", express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));

// General body parsing middleware
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Initialize Passport AFTER body parsing
setupPassport();
app.use(passport.initialize());

// Correctly serve static images from the 'public/uploads' directory
app.use("/uploads", express.static(path.join(__dirname, "public", "uploads")));

// ------------------- API Routes -------------------

// All routes must come after middleware has been configured
app.use("/api/payments/stripe", stripeRoutes);
app.use("/api/payments/chapa", chapaRoutes);
app.use('/api/destinations/tours', tourRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/categories', adminCategoryWriteRoutes);
app.use('/api/destinations/locations', locationRoutes);
app.use('/api/destinations/locations', adminLocationWriteRoutes);
app.use('/api/destinations', destinationRoutes);
app.use('/api/destinations', adminDestinationWriteRoutes);
app.use('/api/admin/destinations', adminDestinationsRoutes);
app.use('/api/admin/users', adminUsersRoutes);
app.use('/api/admin/dashboard', dashboardRoutes);
app.use('/api/admin/tour-providers', tourProvidersRoutes);
app.use('/api/admin/tours', adminToursRoutes);
app.use('/api/admin/analytics', analyticsRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/bookings', adminBookingsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiChatRoutes);
app.use("/api/cultural-heritage", culturalHeritagePublicRoutes);
app.use("/api/admin/cultural-heritage", culturalHeritageAdminRoutes); 
app.use('/api/admin/packages', packageRoutes);
app.use('/api/admin/packages', adminPackageRoutes);
app.use('/api/departures', tourDepartureRoutes);
app.use('/api/departures', adminTourDepartureRoutes);
app.use('/api/admin/provider', providerRoutes); // Mount new provider routes
app.use('/api/itineraries', itineraryRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/reviews', reviewRoutes); // Mount review routes
app.use('/api/testimonials', testimonialRoutes); // Mount testimonial routes
app.use('/api/testimonials', adminTestimonialRoutes);

// Provider portal routes
app.use('/api/provider/categories', providerCategoryRoutes);
app.use('/api/provider/locations', providerLocationRoutes);
app.use('/api/provider/destinations', providerDestinationRoutes);
app.use('/api/provider/tours', providerTourRoutes);
app.use('/api/provider/packages', providerPackageRoutes);
app.use('/api/provider/testimonials', providerTestimonialRoutes);
app.use('/api/provider/stats', providerStatsRoutes);
app.use('/api/provider/profile', providerProfileRoutes);

// Test API route for frontend connectivity
app.get("/api", (req, res) => {
  res.json({ message: "API is working!" });
});

// ------------------- Database Connection & Server Start -------------------

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB Connected");
    // Create default admin user if none exists
    console.log("\n🔧 Checking for admin user...");
    await createDefaultAdmin(false); // Don't disconnect from MongoDB
  })
  .catch(err => console.error(err));

// Default route
app.get("/", (req, res) => {
  res.send("ExploreEthiopia Backend Running");
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});




app.use(errorHandler);