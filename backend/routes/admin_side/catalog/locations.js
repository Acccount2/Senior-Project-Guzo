import express from 'express';
import {
  createLocation,
  updateLocation,
  deleteLocation
} from '../../../controllers/admin_side/catalog/locationController.js';

const router = express.Router();

router.post('/', createLocation);
router.put('/:id', updateLocation);
router.delete('/:id', deleteLocation);

export default router;
