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

// Admin routes
router.get('/', protect, restrictTo('admin'), getTestimonials);
router.get('/pending-count', protect, restrictTo('admin'), getPendingTestimonialsCount);

router
  .route('/:id')
  .delete(protect, restrictTo('admin'), deleteTestimonial);

router.patch('/:id/status', protect, restrictTo('admin'), updateTestimonialStatus);
router.patch('/:id/feature', protect, restrictTo('admin'), toggleFeatureTestimonial);


export default router;
