// Route file for provider packages.
// Lets a provider list, create, read, update and delete their own packages.
// Every request is scoped to the authenticated provider.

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

// List every package owned by the authenticated provider.
router.get('/', getOwnPackages);

// Create a new package for the authenticated provider.
router.post('/', createOwnPackage);

// Fetch one package of the authenticated provider by its id.
router.get('/:id', getOwnPackageById);

// Update a package of the authenticated provider.
router.put('/:id', updateOwnPackage);

// Delete a package of the authenticated provider.
router.delete('/:id', deleteOwnPackage);

export default router;
