import express from 'express';
import { protect, restrictTo } from '../../middleware/auth.js';
import { loadProvider } from '../../middleware/providerAuth.js';
import { getProviderProfile } from '../../controllers/provider_side/profileController.js';

const router = express.Router();

router.use(protect, restrictTo('provider'), loadProvider);

router.get('/', getProviderProfile);

export default router;
