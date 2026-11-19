import express from 'express';
import {
  getPackagesByTour,
} from '../../../controllers/user_side/catalog/packageController.js';

const router = express.Router();

// Public routes
router.get("/by-tour/:tourId", getPackagesByTour);

export default router;
