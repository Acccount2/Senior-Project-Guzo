// Testimonial routes.
// Anyone can read featured testimonials and signed in users can submit a new one.

import express from 'express';
import {
  createTestimonial,
  getFeaturedTestimonials,
} from '../../../controllers/user_side/engagement/testimonialController.js';
import { protect } from '../../../middleware/auth.js';
import multer from 'multer';

const upload = multer({ storage: multer.memoryStorage() });

const router = express.Router();

// List featured testimonials for the public site.
router.get('/featured', getFeaturedTestimonials);

// Create a testimonial with up to five uploaded photos.
router.post('/', protect, upload.array('photos', 5), createTestimonial);

export default router;
