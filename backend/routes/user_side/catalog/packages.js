// Package routes for the public catalog.
// They return the tour packages that belong to a given tour.

import express from 'express';
import {
  getPackagesByTour,
} from '../../../controllers/user_side/catalog/packageController.js';

const router = express.Router();

// List the packages that belong to the given tour.
router.get("/by-tour/:tourId", getPackagesByTour);

export default router;
