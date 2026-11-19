import express from 'express';
import { getDashboardAnalytics, getBookingAnalytics } from '../../../controllers/admin_side/statistics/analyticsController.js';
import { protect, restrictTo } from '../../../middleware/auth.js';

const router = express.Router();

// Apply authentication and admin role restriction to all routes
router.use(protect);
router.use(restrictTo('admin'));

router.get('/dashboard', getDashboardAnalytics);
router.get('/bookings', getBookingAnalytics);

export default router;
