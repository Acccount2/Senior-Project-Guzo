import express from 'express';
import {
  getAllPackages,
  getPackageById,
  createPackage,
  updatePackage,
  deletePackage,
  getPackagesByProvider,
  getPackagesByTour,
} from '../../controllers/Destinations/packageController.js';
import { protect, restrictTo } from '../../middleware/auth.js';

const router = express.Router();

// Public routes
router.get("/by-tour/:tourId", getPackagesByTour);

// Protected admin routes
router.get("/by-provider/:providerId", protect, restrictTo('admin'), getPackagesByProvider);
router.use(protect); 
router.use(restrictTo('admin')); 
router
  .route('/')
  .get(getAllPackages)
  .post(createPackage);

router
  .route('/:id')
  .get(getPackageById)
  .put(updatePackage)
  .delete(deletePackage);

export default router;
