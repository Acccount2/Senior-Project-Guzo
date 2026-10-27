import express from 'express';
import {
  getDestinations,
  getDestinationById,
  createDestination,
  updateDestination,
  deleteDestination,
  getFeaturedDestinations,
} from '../../controllers/Destinations/destinationController.js';

const router = express.Router();

router.get('/', getDestinations);
router.get('/featured', getFeaturedDestinations);
router.get('/:id', getDestinationById);
router.post('/create', createDestination);
router.put('/:id', updateDestination);
router.delete('/:id', deleteDestination);

export default router;