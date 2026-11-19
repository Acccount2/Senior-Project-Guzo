import express from 'express';
import {
  createTestimonial,
  getFeaturedTestimonials,
} from '../../../controllers/user_side/engagement/testimonialController.js';
import { protect } from '../../../middleware/auth.js';
import multer from 'multer';

const upload = multer({ storage: multer.memoryStorage() });

const router = express.Router();

// Public route
router.get('/featured', getFeaturedTestimonials);

// User route
router.post('/', protect, upload.array('photos', 5), createTestimonial);


export default router;
