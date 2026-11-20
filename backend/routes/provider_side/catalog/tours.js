// Route file for provider tours.
// Lets a provider list, create, read, update, feature and delete their own tours.
// Image uploads are handled by the shared cloudinary upload middleware.
// Every request is scoped to the authenticated provider.

import express from 'express';
import { protect, restrictTo } from '../../../middleware/auth.js';
import { loadProvider } from '../../../middleware/providerAuth.js';
import {
  getOwnTours,
  getOwnTourById,
  createOwnTour,
  updateOwnTour,
  toggleFeaturedTour,
  deleteOwnTour
} from '../../../controllers/provider_side/catalog/tourController.js';
import upload from '../../../config/uploadCloudinary.js';

const router = express.Router();

router.use(protect, restrictTo('provider'), loadProvider);

// List every tour owned by the authenticated provider.
router.get('/', getOwnTours);

// Create a tour and accept up to ten uploaded images.
router.post('/', upload.array('images', 10), createOwnTour);

// Fetch one tour of the authenticated provider by its id.
router.get('/:id', getOwnTourById);

// Update a tour and accept up to ten replacement images.
router.put('/:id', upload.array('images', 10), updateOwnTour);

// Flip the featured flag of one tour owned by the authenticated provider.
router.patch('/:id/toggle-featured', toggleFeaturedTour);

// Delete a tour of the authenticated provider.
router.delete('/:id', deleteOwnTour);

export default router;
