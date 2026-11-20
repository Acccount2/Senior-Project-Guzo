// Route module for admin tour package management.
// Mounted at /api/admin/packages and every route requires an admin token.

import express from 'express';
import {
  getAllPackages,
  getPackageById,
  createPackage,
  updatePackage,
  deletePackage,
  getPackagesByProvider,
} from '../../../controllers/admin_side/catalog/packageController.js';
import { protect, restrictTo } from '../../../middleware/auth.js';

const router = express.Router();

// Read packages that belong to a single provider
router.get("/by-provider/:providerId", protect, restrictTo('admin'), getPackagesByProvider);

// Every route below this point requires an authenticated admin
router.use(protect);
router.use(restrictTo('admin'));

// Collection routes for packages, list all packages or create a new one
router
  .route('/')
  .get(getAllPackages)
  .post(createPackage);

// Single package routes, read, replace or remove one package
router
  .route('/:id')
  .get(getPackageById)
  .put(updatePackage)
  .delete(deletePackage);

export default router;
