// Activity routes for trip itineraries.
// Every endpoint here requires a logged in user.

import express from 'express';
import { createActivity } from '../../../controllers/user_side/trip/itineraryController.js';
import { protect } from '../../../middleware/auth.js';

const router = express.Router();

router.use(protect);

// Create a new activity.
router.route('/')
  .post(createActivity);

export default router;
