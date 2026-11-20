// Route module for admin dashboard data.
// Mounted at /api/admin/dashboard and every route requires an admin token.

import express from 'express';
import { getDashboardStats, getRecentActivities } from '../../../controllers/admin_side/statistics/dashboardController.js';
import { protect, restrictTo } from '../../../middleware/auth.js';

const router = express.Router();

// Guard every route in this file with the admin check
router.use(protect);
router.use(restrictTo('admin'));

// Summary statistics for the dashboard
router.get('/stats', getDashboardStats);

// Recent activity feed for the dashboard
router.get('/activities', getRecentActivities);

export default router;
