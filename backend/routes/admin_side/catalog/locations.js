// Route module for admin location writes.
// Mounted at /api/destinations/locations and uses the shared location controller.

import express from 'express';
import { protect, restrictTo } from '../../../middleware/auth.js';
import {
  createLocation,
  updateLocation,
  deleteLocation
} from '../../../controllers/admin_side/catalog/locationController.js';

const router = express.Router();

// Every write in this file requires an authenticated admin.
router.use(protect, restrictTo('admin'));

// Write routes for locations
router.post('/', createLocation);
router.put('/:id', updateLocation);
router.delete('/:id', deleteLocation);

export default router;
