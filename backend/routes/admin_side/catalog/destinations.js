import express from 'express';
import {
  createDestination,
  updateDestination,
  deleteDestination,
} from '../../../controllers/admin_side/catalog/destinationController.js';

const router = express.Router();

router.post('/create', createDestination);
router.put('/:id', updateDestination);
router.delete('/:id', deleteDestination);

export default router;
