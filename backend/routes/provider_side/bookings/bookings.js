// Route file for provider bookings.
// Exposes the bookings and booked packages that belong to the authenticated provider.
// Every request must pass a provider token before it reaches these handlers.

import express from 'express';
import { protect, restrictTo } from '../../../middleware/auth.js';
import { loadProvider } from '../../../middleware/providerAuth.js';
import {
  getOwnBookings,
  getOwnBookedPackages,
  decideOwnBookingRefund
} from '../../../controllers/provider_side/bookings/bookingController.js';

const router = express.Router();

router.use(protect, restrictTo('provider'), loadProvider);

// Get all bookings that belong to the authenticated provider.
router.get('/', getOwnBookings);

// Get the packages that were booked from the authenticated provider.
router.get('/packages', getOwnBookedPackages);

// Approve or reject a pending refund request on one of the provider's bookings.
router.patch('/:id/refund', decideOwnBookingRefund);

export default router;
