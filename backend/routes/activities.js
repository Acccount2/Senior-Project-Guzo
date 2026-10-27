// routes/activities.js
import express from 'express';
import { createActivity } from '../controllers/itineraryController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .post(createActivity);

export default router;
