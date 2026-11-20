// Location routes for the public catalog.
// They list locations and return a single location by id.

import express from 'express';
import {
  getLocations,
  getLocationById,
} from '../../../controllers/user_side/catalog/locationController.js';

const router = express.Router();

// List all locations.
router.get('/', getLocations);

// Get a single location by its id.
router.get('/:id', getLocationById);

export default router;
