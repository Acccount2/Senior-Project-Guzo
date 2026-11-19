import express from 'express';
import { getDashboardStats, getRecentActivities } from '../../../controllers/admin_side/statistics/dashboardController.js';
import { protect, restrictTo } from '../../../middleware/auth.js';

const router = express.Router();

// Apply authentication and admin role restriction to all routes
router.use(protect);
router.use(restrictTo('admin'));

// Dashboard statistics
router.get('/stats', getDashboardStats);

// Recent activities
router.get('/activities', getRecentActivities);

export default router;
