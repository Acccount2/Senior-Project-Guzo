// Tour routes for the public catalog.
// They list tours and return a single tour by id.

import express from 'express';
import {
  getTours,
  getTourById,
} from '../../../controllers/user_side/catalog/tourController.js';

const router = express.Router();

// List all tours.
router.get('/', getTours);

// Get a single tour by its id.
router.get('/id/:id', getTourById);

export default router;
