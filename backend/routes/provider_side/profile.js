// Route file for the provider profile.
// Returns the profile of the authenticated provider.
// Requires a provider token before the single handler runs.

import express from 'express';
import { protect, restrictTo } from '../../middleware/auth.js';
import { loadProvider } from '../../middleware/providerAuth.js';
import { getProviderProfile } from '../../controllers/provider_side/profileController.js';

const router = express.Router();

router.use(protect, restrictTo('provider'), loadProvider);

// Get the profile of the authenticated provider.
router.get('/', getProviderProfile);

export default router;
