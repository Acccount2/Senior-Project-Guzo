import express from 'express';
import { protect, restrictTo } from '../../../middleware/auth.js';
import { loadProvider } from '../../../middleware/providerAuth.js';
import {
  getOwnLocations,
  getOwnLocationById,
  createOwnLocation,
  updateOwnLocation,
  deleteOwnLocation
} from '../../../controllers/provider_side/catalog/locationController.js';

const router = express.Router();

router.use(protect, restrictTo('provider'), loadProvider);

router.get('/', getOwnLocations);
router.post('/', createOwnLocation);
router.get('/:id', getOwnLocationById);
router.put('/:id', updateOwnLocation);
router.delete('/:id', deleteOwnLocation);

export default router;
