import express from 'express';
import { protect, restrictTo } from '../../../middleware/auth.js';
import { loadProvider } from '../../../middleware/providerAuth.js';
import {
  getOwnTours,
  getOwnTourById,
  createOwnTour,
  updateOwnTour,
  toggleFeaturedTour,
  deleteOwnTour
} from '../../../controllers/provider_side/catalog/tourController.js';
import upload from '../../../config/uploadCloudinary.js';

const router = express.Router();

router.use(protect, restrictTo('provider'), loadProvider);

router.get('/', getOwnTours);
router.post('/', upload.array('images', 10), createOwnTour);
router.get('/:id', getOwnTourById);
router.put('/:id', upload.array('images', 10), updateOwnTour);
router.patch('/:id/toggle-featured', toggleFeaturedTour);
router.delete('/:id', deleteOwnTour);

export default router;
