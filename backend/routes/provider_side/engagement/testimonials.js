import express from 'express';
import { protect, restrictTo } from '../../../middleware/auth.js';
import { loadProvider } from '../../../middleware/providerAuth.js';
import {
  getOwnTestimonials,
  updateOwnTestimonialStatus,
  toggleOwnTestimonialFeature
} from '../../../controllers/provider_side/engagement/testimonialController.js';

const router = express.Router();

router.use(protect, restrictTo('provider'), loadProvider);

router.get('/', getOwnTestimonials);
router.patch('/:id/status', updateOwnTestimonialStatus);
router.patch('/:id/feature', toggleOwnTestimonialFeature);

export default router;
