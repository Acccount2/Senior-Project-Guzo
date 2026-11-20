// Tour departure routes for the public catalog.
// They return the departures that belong to a package or a tour.

import express from 'express';
import {
  getDeparturesByPackage,
  getDeparturesByTour,
} from '../../../controllers/user_side/catalog/tourDepartureController.js';

const router = express.Router();

// List the departures for the given package.
router.get('/package/:packageId', getDeparturesByPackage);

// List the departures for the given tour.
router.get('/tour/:tourId', getDeparturesByTour);

export default router;
