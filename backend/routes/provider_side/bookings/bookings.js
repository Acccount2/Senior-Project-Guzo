import express from 'express';
import { protect, restrictTo } from '../../../middleware/auth.js';
import { loadProvider } from '../../../middleware/providerAuth.js';
import {
  getOwnBookings,
  getOwnBookedPackages
} from '../../../controllers/provider_side/bookings/bookingController.js';

const router = express.Router();

router.use(protect, restrictTo('provider'), loadProvider);

router.get('/', getOwnBookings);
router.get('/packages', getOwnBookedPackages);

export default router;
