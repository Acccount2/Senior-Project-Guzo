// Route module for admin testimonial moderation.
// Mounted at /api/testimonials.
// Each route applies its own admin guard instead of a shared use call.

import express from 'express';
import {
  getTestimonials,
  updateTestimonialStatus,
  toggleFeatureTestimonial,
  deleteTestimonial,
  getPendingTestimonialsCount,
} from '../../../controllers/admin_side/engagement/testimonialController.js';
import { protect, restrictTo } from '../../../middleware/auth.js';

const router = express.Router();

// Read routes for testimonials, list them or count the pending ones
router.get('/', protect, restrictTo('admin'), getTestimonials);
router.get('/pending-count', protect, restrictTo('admin'), getPendingTestimonialsCount);

// Remove a single testimonial
router
  .route('/:id')
  .delete(protect, restrictTo('admin'), deleteTestimonial);

// Moderation routes for a single testimonial
router.patch('/:id/status', protect, restrictTo('admin'), updateTestimonialStatus);
router.patch('/:id/feature', protect, restrictTo('admin'), toggleFeatureTestimonial);

export default router;
