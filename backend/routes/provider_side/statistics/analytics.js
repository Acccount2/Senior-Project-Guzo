// Route module for provider analytics reports.
// Mounted at /api/provider/analytics and every route requires a provider token.

import express from 'express';
import { getDashboardAnalytics } from '../../../controllers/provider_side/statistics/analyticsController.js';
import { protect, restrictTo } from '../../../middleware/auth.js';
import { loadProvider } from '../../../middleware/providerAuth.js';

const router = express.Router();

// Guard every route in this file with the provider check
router.use(protect, restrictTo('provider'), loadProvider);

// Analytics report for the dashboard
router.get('/dashboard', getDashboardAnalytics);

export default router;
