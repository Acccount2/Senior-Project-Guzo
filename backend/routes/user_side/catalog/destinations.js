// Destination routes for the public catalog.
// They list destinations, expose featured destinations and fetch one destination by id.

import express from 'express';
import {
  getDestinations,
  getDestinationById,
  getFeaturedDestinations,
} from '../../../controllers/user_side/catalog/destinationController.js';

const router = express.Router();

// List all destinations.
router.get('/', getDestinations);

// List the destinations that are marked as featured.
router.get('/featured', getFeaturedDestinations);

// Get a single destination by its id.
router.get('/:id', getDestinationById);

export default router;
