import express from 'express';
import {
  getDeparturesByPackage,
  getDeparturesByTour,
} from '../../../controllers/user_side/catalog/tourDepartureController.js';

const router = express.Router();

// Public routes
router.get('/package/:packageId', getDeparturesByPackage);
router.get('/tour/:tourId', getDeparturesByTour);

export default router;
