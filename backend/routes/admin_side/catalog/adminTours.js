// Route module for admin tour management.
// Mounted at /api/admin/tours.
// The featured list is public while the remaining routes require an admin token.

import express from "express";
import {
  getAdminTours,
  exportAdminTours,
  getAdminTourById,
  createTour,
  updateAdminTour,
  deleteAdminTour,
  getFeaturedTours,
  toggleFeaturedTour,
  updateFeaturedOrder,
} from "../../../controllers/admin_side/catalog/adminTourController.js";
import { protect, restrictTo } from '../../../middleware/auth.js';
import upload from '../../../config/uploadCloudinary.js';

const router = express.Router();

// Public route that lists featured tours
router.get('/featured', getFeaturedTours);

// Every route below this point requires an authenticated admin
router.use(protect);
router.use(restrictTo('admin'));

// Read routes for tours. The export path is declared before the identifier
// route so it is not captured by the generic match.
router.get("/", getAdminTours);
router.get("/export", exportAdminTours);
router.get("/:id", getAdminTourById);

// Write routes for tours, images are uploaded to Cloudinary
router.post("/", upload.array('images', 10), createTour);
router.put("/:id", upload.array('images', 10), updateAdminTour);
router.patch("/:id", upload.array('images', 10), updateAdminTour);

// Featured flag routes for tours
router.patch('/:id/toggle-featured', toggleFeaturedTour);
router.patch('/update-featured-order', updateFeaturedOrder);

// Remove a tour by its identifier
router.delete("/:id", deleteAdminTour);

export default router;
