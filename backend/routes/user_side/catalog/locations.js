import express from 'express';
import {
  getLocations,
  getLocationById,
} from '../../../controllers/user_side/catalog/locationController.js';

const router = express.Router();

router.get('/', getLocations);
router.get('/:id', getLocationById);

export default router;
