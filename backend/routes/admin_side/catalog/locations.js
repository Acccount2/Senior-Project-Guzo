// Route module for admin location writes.
// Mounted at /api/destinations/locations and uses the shared location controller.

import express from 'express';
import {
  createLocation,
  updateLocation,
  deleteLocation
} from '../../../controllers/admin_side/catalog/locationController.js';

const router = express.Router();

// Write routes for locations
router.post('/', createLocation);
router.put('/:id', updateLocation);
router.delete('/:id', deleteLocation);

export default router;
