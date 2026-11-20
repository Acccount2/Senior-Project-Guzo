// Route file for provider statistics.
// Returns the dashboard statistics of the authenticated provider.
// Requires a provider token before the single handler runs.

import express from 'express';
import { protect, restrictTo } from '../../../middleware/auth.js';
import { loadProvider } from '../../../middleware/providerAuth.js';
import { getProviderStats } from '../../../controllers/provider_side/statistics/statsController.js';

const router = express.Router();

router.use(protect, restrictTo('provider'), loadProvider);

// Get the statistics for the authenticated provider.
router.get('/', getProviderStats);

export default router;
