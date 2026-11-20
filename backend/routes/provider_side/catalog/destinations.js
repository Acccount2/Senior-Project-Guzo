import express from 'express';
import { protect, restrictTo } from '../../../middleware/auth.js';
import { loadProvider } from '../../../middleware/providerAuth.js';
import {
  getOwnDestinations,
  getOwnDestinationById,
  createOwnDestination,
  updateOwnDestination,
  deleteOwnDestination
} from '../../../controllers/provider_side/catalog/destinationController.js';
import upload from '../../../config/uploadCloudinary.js';

const router = express.Router();

router.use(protect, restrictTo('provider'), loadProvider);

router.get('/', getOwnDestinations);
router.post('/', upload.array('images', 10), createOwnDestination);
router.get('/:id', getOwnDestinationById);
router.put('/:id', upload.array('images', 10), updateOwnDestination);
router.delete('/:id', deleteOwnDestination);

export default router;
