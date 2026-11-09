import express from 'express';
import {
  createTestimonial,
  getTestimonials,
  getFeaturedTestimonials,
  updateTestimonialStatus,
  toggleFeatureTestimonial,
  deleteTestimonial,
  getPendingTestimonialsCount,
} from '../../controllers/engagement/testimonialController.js';
import { protect, restrictTo } from '../../middleware/auth.js';
import multer from 'multer';

const upload = multer({ storage: multer.memoryStorage() });

const router = express.Router();

// Public route
router.get('/featured', getFeaturedTestimonials);

// User route
router.post('/', protect, upload.array('photos', 5), createTestimonial);

// Admin routes
router.get('/', protect, restrictTo('admin'), getTestimonials);
router.get('/pending-count', protect, restrictTo('admin'), getPendingTestimonialsCount);

router
  .route('/:id')
  .delete(protect, restrictTo('admin'), deleteTestimonial);

router.patch('/:id/status', protect, restrictTo('admin'), updateTestimonialStatus);
router.patch('/:id/feature', protect, restrictTo('admin'), toggleFeatureTestimonial);


export default router;