// Route module for provider dashboard data.
// Mounted at /api/provider/dashboard and every route requires a provider token.

import express from 'express';
import { getDashboardStats } from '../../../controllers/provider_side/statistics/dashboardController.js';
import { protect, restrictTo } from '../../../middleware/auth.js';
import { loadProvider } from '../../../middleware/providerAuth.js';

const router = express.Router();

// Guard every route in this file with the provider check
router.use(protect, restrictTo('provider'), loadProvider);

// Summary statistics for the dashboard
router.get('/stats', getDashboardStats);

export default router;
