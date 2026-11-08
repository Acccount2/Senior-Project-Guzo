import express from 'express';
import {
  getDeparturesByPackage,
  getDeparturesByTour,
  createDeparture,
  updateDeparture,
  deleteDeparture,
  getAllDepartures,
  generateDepartures,
} from '../../controllers/destinations/tourDepartureController.js';
import { protect, restrictTo } from '../../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/package/:packageId', getDeparturesByPackage);
router.get('/tour/:tourId', getDeparturesByTour);

// Protected admin routes
router.use(protect);
router.use(restrictTo('admin'));

router.get('/', getAllDepartures);
router.post('/', createDeparture);
router.post('/generate', generateDepartures);
router.put('/:id', updateDeparture);
router.delete('/:id', deleteDeparture);

export default router;
