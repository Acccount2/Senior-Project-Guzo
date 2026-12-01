// Application entry point. It configures the Express middleware stack, mounts
// every API route group, connects to MongoDB, and starts the HTTP server.

import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import passport from "passport";
import setupPassport from "./config/passport.js";
import createDefaultAdmin from './scripts/createAdmin.js';

dotenv.config();

// Public and user facing route imports
import authRoutes from './routes/user_side/users/auth.js';
import aiChatRoutes from './routes/user_side/aiChat.js';
import activityRoutes from './routes/user_side/trip/activities.js';
import categoryRoutes from './routes/user_side/catalog/categories.js';
import locationRoutes from './routes/user_side/catalog/locations.js';
import destinationRoutes from './routes/user_side/catalog/destinations.js';
import tourRoutes from './routes/user_side/catalog/tours.js';
import tourDepartureRoutes from './routes/user_side/catalog/tourDepartures.js';
import packageRoutes from './routes/user_side/catalog/packages.js';
import culturalHeritagePublicRoutes from './routes/user_side/heritage/culturalHeritagePublicRoutes.js';
import itineraryRoutes from './routes/user_side/trip/itineraries.js';
import reviewRoutes from './routes/user_side/engagement/reviews.js';
import testimonialRoutes from './routes/user_side/engagement/testimonials.js';
import bookingsRoutes from './routes/user_side/bookings/bookings.js';
import stripeRoutes from "./routes/user_side/payments/stripeRoutes.js";
import chapaRoutes from "./routes/user_side/payments/chapaRoutes.js";


// Admin route imports
import dashboardRoutes from './routes/admin_side/statistics/dashboardRoutes.js';
import analyticsRoutes from './routes/admin_side/statistics/analytics.js';
import adminLocationWriteRoutes from './routes/admin_side/catalog/locations.js';
import adminCategoryWriteRoutes from './routes/admin_side/catalog/categories.js';
import adminDestinationsRoutes from './routes/admin_side/catalog/adminDestinations.js';
import adminDestinationWriteRoutes from './routes/admin_side/catalog/destinations.js';
import adminToursRoutes from './routes/admin_side/catalog/adminTours.js';
import adminTourDepartureRoutes from './routes/admin_side/catalog/tourDepartures.js';
import adminPackageRoutes from './routes/admin_side/catalog/packages.js';
import tourProvidersRoutes from './routes/admin_side/providers/tourProviders.js';
import providerRoutes from './routes/admin_side/providers/provider.js';
import culturalHeritageAdminRoutes from './routes/admin_side/heritage/culturalHeritageAdminRoutes.js';
import adminUsersRoutes from './routes/admin_side/users/adminUsers.js';
import adminBookingsRoutes from './routes/admin_side/bookings/bookings.js';
import adminTestimonialRoutes from './routes/admin_side/engagement/testimonials.js';
import { errorHandler } from './middleware/errorHandler.js';
import { guardObjectIdParams } from './middleware/validateObjectId.js';


// Provider portal route imports
import providerDashboardRoutes from './routes/provider_side/statistics/dashboardRoutes.js';
import providerAnalyticsRoutes from './routes/provider_side/statistics/analytics.js';
import providerCategoryRoutes from './routes/provider_side/catalog/categories.js';
import providerLocationRoutes from './routes/provider_side/catalog/locations.js';
import providerDestinationRoutes from './routes/provider_side/catalog/destinations.js';
import providerTourRoutes from './routes/provider_side/catalog/tours.js';
import providerPackageRoutes from './routes/provider_side/catalog/packages.js';
import providerBookingRoutes from './routes/provider_side/bookings/bookings.js';
import providerProfileRoutes from './routes/provider_side/profile.js';

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Trust the first proxy so secure cookies and client IPs are detected correctly
// when the app runs behind a load balancer or reverse proxy such as Render.
app.set('trust proxy', 1);

// Middleware configuration
// CORS is configured first so browsers receive the correct access headers.
app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = [
        "http://localhost:5173",
        "http://localhost:5175",
        "https://guzoapp.netlify.app",
        "https://guzoproject.vercel.app"
      ];

      // Requests with no origin such as mobile apps or curl calls are allowed,
      // together with any origin that appears in the allowed list.
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  })
);

// Security middleware runs before the routes so every request is protected.
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));

app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Rate limiter caps how many requests a single client can make in a time window.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// The Stripe webhook is mounted before the general body parser so the raw
// request body stays available for signature verification.
app.use("/api/payments/stripe/webhook", express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));

// General body parsers that read JSON and form encoded request payloads.
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Parse cookies so the httpOnly refresh token is available on auth requests.
app.use(cookieParser());

// Passport is initialized after the body parsers have run.
setupPassport();
app.use(passport.initialize());

// Serve uploaded images from the public uploads folder.
app.use("/uploads", express.static(path.join(__dirname, "public", "uploads")));

// API routes
// Every route group is mounted after the middleware above has been configured.

// Reject malformed ObjectId route parameters on every router before the request
// reaches a controller, so a bad id returns 400 instead of leaking a Mongoose
// "Cast to ObjectId" error. The guard is a no-op for routers without id params.
[
  authRoutes, activityRoutes,
  categoryRoutes, adminCategoryWriteRoutes,
  locationRoutes, adminLocationWriteRoutes,
  destinationRoutes, adminDestinationWriteRoutes, adminDestinationsRoutes,
  tourRoutes, tourDepartureRoutes, adminTourDepartureRoutes,
  packageRoutes, adminPackageRoutes,
  culturalHeritagePublicRoutes, culturalHeritageAdminRoutes,
  itineraryRoutes, reviewRoutes, testimonialRoutes, adminTestimonialRoutes,
  bookingsRoutes, adminBookingsRoutes,
  adminToursRoutes, tourProvidersRoutes, providerRoutes, adminUsersRoutes,
  providerCategoryRoutes, providerLocationRoutes, providerDestinationRoutes,
  providerTourRoutes, providerPackageRoutes, providerBookingRoutes, providerProfileRoutes,
].forEach(guardObjectIdParams);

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
app.use('/api/admin/provider', providerRoutes);
app.use('/api/itineraries', itineraryRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/testimonials', adminTestimonialRoutes);

// Provider portal routes
app.use('/api/provider/categories', providerCategoryRoutes);
app.use('/api/provider/locations', providerLocationRoutes);
app.use('/api/provider/destinations', providerDestinationRoutes);
app.use('/api/provider/tours', providerTourRoutes);
app.use('/api/provider/packages', providerPackageRoutes);
app.use('/api/provider/bookings', providerBookingRoutes);
app.use('/api/provider/dashboard', providerDashboardRoutes);
app.use('/api/provider/analytics', providerAnalyticsRoutes);
app.use('/api/provider/profile', providerProfileRoutes);

// Simple health check endpoint used to confirm the API is reachable.
app.get("/api", (req, res) => {
  res.json({ message: "API is working!" });
});

// Database connection and server start
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB Connected");

    // Create the default admin account when none exists yet.
    console.log("\n Checking for admin user...");
    await createDefaultAdmin(false);
  })
  .catch(err => console.error(err));

// Root route that confirms the backend process is running.
app.get("/", (req, res) => {
  res.send("Guzo Backend Running");
});

// Global error handler that converts thrown errors into a JSON response. It is
// registered before the listen call so it is mounted on the middleware stack.
app.use(errorHandler);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
