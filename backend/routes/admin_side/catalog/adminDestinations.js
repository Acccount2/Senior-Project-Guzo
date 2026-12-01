// Route module for admin destination management.
// Mounted at /api/admin/destinations.
// Handlers that create or update destinations accept multipart image uploads.

import express from 'express';
import {
  getAdminDestinations,
  getAdminDestinationById,
  createAdminDestination,
  updateAdminDestination,
  deleteAdminDestination,
  getFeaturedDestinations,
  toggleFeaturedDestination,
  updateFeaturedOrder,
  searchDestinationByName
} from '../../../controllers/admin_side/catalog/adminDestinationsController.js';
import upload from '../../../config/uploadCloudinary.js';
import { protect, restrictTo } from '../../../middleware/auth.js';

const router = express.Router();

// Every route in this admin module requires an authenticated admin.
router.use(protect, restrictTo('admin'));

// Read routes for destinations. Specific paths are declared before the
// identifier route so they are not captured by the generic match.
router.get('/', getAdminDestinations);
router.get('/featured', getFeaturedDestinations);
router.get('/search', searchDestinationByName);
router.get('/:id', getAdminDestinationById);

// Write routes for destinations. Images are handled by Cloudinary upload
router.post('/create', upload.array('images', 10), createAdminDestination);
router.put('/:id', upload.array('images', 10), updateAdminDestination);

// Featured flag routes for destinations
router.patch('/:id/toggle-featured', toggleFeaturedDestination);
router.patch('/update-featured-order', updateFeaturedOrder);

// Remove a destination by its identifier
router.delete('/:id', deleteAdminDestination);

export default router;
