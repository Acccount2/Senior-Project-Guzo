// Route module for admin destination writes.
// Mounted at /api/destinations and uses the shared destination controller.

import express from 'express';
import { protect, restrictTo } from '../../../middleware/auth.js';
import {
  createDestination,
  updateDestination,
  deleteDestination,
} from '../../../controllers/admin_side/catalog/destinationController.js';

const router = express.Router();

// Every write in this file requires an authenticated admin.
router.use(protect, restrictTo('admin'));

// Write routes for destinations
router.post('/create', createDestination);
router.put('/:id', updateDestination);
router.delete('/:id', deleteDestination);

export default router;
