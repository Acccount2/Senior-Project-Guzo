// Route file for provider destinations.
// Lets a provider list, create, read, update and delete their own destinations.
// Image uploads are handled by the shared cloudinary upload middleware.
// Every request is scoped to the authenticated provider.

import express from 'express';
import { protect, restrictTo } from '../../../middleware/auth.js';
import { loadProvider } from '../../../middleware/providerAuth.js';
import {
  getOwnDestinations,
  getOwnDestinationById,
  createOwnDestination,
  updateOwnDestination,
  deleteOwnDestination
} from '../../../controllers/provider_side/catalog/destinationController.js';
import upload from '../../../config/uploadCloudinary.js';

const router = express.Router();

router.use(protect, restrictTo('provider'), loadProvider);

// List every destination owned by the authenticated provider.
router.get('/', getOwnDestinations);

// Create a destination and accept up to ten uploaded images.
router.post('/', upload.array('images', 10), createOwnDestination);

// Fetch one destination of the authenticated provider by its id.
router.get('/:id', getOwnDestinationById);

// Update a destination and accept up to ten replacement images.
router.put('/:id', upload.array('images', 10), updateOwnDestination);

// Delete a destination of the authenticated provider.
router.delete('/:id', deleteOwnDestination);

export default router;
