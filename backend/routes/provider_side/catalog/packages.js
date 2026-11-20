import express from 'express';
import { protect, restrictTo } from '../../../middleware/auth.js';
import { loadProvider } from '../../../middleware/providerAuth.js';
import {
  getOwnPackages,
  getOwnPackageById,
  createOwnPackage,
  updateOwnPackage,
  deleteOwnPackage
} from '../../../controllers/provider_side/catalog/packageController.js';

const router = express.Router();

router.use(protect, restrictTo('provider'), loadProvider);

router.get('/', getOwnPackages);
router.post('/', createOwnPackage);
router.get('/:id', getOwnPackageById);
router.put('/:id', updateOwnPackage);
router.delete('/:id', deleteOwnPackage);

export default router;
