// Route module for admin analytics reports.
// Mounted at /api/admin/analytics and every route requires an admin token.

import express from 'express';
import { getDashboardAnalytics, getBookingAnalytics } from '../../../controllers/admin_side/statistics/analyticsController.js';
import { protect, restrictTo } from '../../../middleware/auth.js';

const router = express.Router();

// Guard every route in this file with the admin check
router.use(protect);
router.use(restrictTo('admin'));

// Analytics reports for the dashboard and for bookings
router.get('/dashboard', getDashboardAnalytics);
router.get('/bookings', getBookingAnalytics);

export default router;
