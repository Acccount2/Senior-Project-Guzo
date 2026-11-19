import express from 'express';
import {
  getDestinations,
  getDestinationById,
  getFeaturedDestinations,
} from '../../../controllers/user_side/catalog/destinationController.js';

const router = express.Router();

router.get('/', getDestinations);
router.get('/featured', getFeaturedDestinations);
router.get('/:id', getDestinationById);

export default router;
