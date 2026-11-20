// Route file for provider locations.
// Lets a provider list, create, read, update and delete their own locations.
// Every request is scoped to the authenticated provider.

import express from 'express';
import { protect, restrictTo } from '../../../middleware/auth.js';
import { loadProvider } from '../../../middleware/providerAuth.js';
import {
  getOwnLocations,
  getOwnLocationById,
  createOwnLocation,
  updateOwnLocation,
  deleteOwnLocation
} from '../../../controllers/provider_side/catalog/locationController.js';

const router = express.Router();

router.use(protect, restrictTo('provider'), loadProvider);

// List every location owned by the authenticated provider.
router.get('/', getOwnLocations);

// Create a new location for the authenticated provider.
router.post('/', createOwnLocation);

// Fetch one location of the authenticated provider by its id.
router.get('/:id', getOwnLocationById);

// Update a location of the authenticated provider.
router.put('/:id', updateOwnLocation);

// Delete a location of the authenticated provider.
router.delete('/:id', deleteOwnLocation);

export default router;
