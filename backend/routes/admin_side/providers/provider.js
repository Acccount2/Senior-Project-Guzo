// Route module for admin provider package views.
// Mounted at /api/admin/provider and every route requires an admin token.

import express from 'express';
import { getMyPackagesWithBookings } from '../../../controllers/admin_side/providers/providerController.js';
import { protect, restrictTo } from '../../../middleware/auth.js';

const router = express.Router();

// Guard every route in this file with the admin check
router.use(protect);
router.use(restrictTo('admin'));

// Read the packages of the current provider together with their bookings
router.get('/my-packages', getMyPackagesWithBookings);

export default router;
