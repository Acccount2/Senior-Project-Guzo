// Route module for admin tour departure management.
// Mounted at /api/departures and every route requires an admin token.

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

// Every route in this file requires an authenticated admin
router.use(protect);
router.use(restrictTo('admin'));

// Read every tour departure
router.get('/', getAllDepartures);

// Create a single departure or generate a batch of departures
router.post('/', createDeparture);
router.post('/generate', generateDepartures);

// Update or remove a single departure
router.put('/:id', updateDeparture);
router.delete('/:id', deleteDeparture);

export default router;
