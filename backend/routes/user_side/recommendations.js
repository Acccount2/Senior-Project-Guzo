// Route module for personalised recommendations.
// Exposes one authenticated endpoint that returns ranked catalog matches for the
// signed-in traveller.

import express from 'express';
import { authenticate } from '../../middleware/auth.js';
import { getMyRecommendations } from '../../controllers/user_side/recommendations/recommendationController.js';

const router = express.Router();

// Return recommendations for the signed-in traveller.
router.get('/me', authenticate, getMyRecommendations);

export default router;
