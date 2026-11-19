import express from 'express';
import {
  createDeparture,
  updateDeparture,
  deleteDeparture,
  getAllDepartures,
  generateDepartures,
} from '../../../controllers/admin_side/catalog/tourDepartureController.js';
import { protect, restrictTo } from '../../../middleware/auth.js';

const router = express.Router();

// Protected admin routes
router.use(protect);
router.use(restrictTo('admin'));

router.get('/', getAllDepartures);
router.post('/', createDeparture);
router.post('/generate', generateDepartures);
router.put('/:id', updateDeparture);
router.delete('/:id', deleteDeparture);

export default router;
