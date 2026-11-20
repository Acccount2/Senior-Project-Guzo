// Route file for provider tour categories.
// Lets a provider list, create, read, update and delete their own categories.
// Every request is scoped to the authenticated provider.

import express from 'express';
import { protect, restrictTo } from '../../../middleware/auth.js';
import { loadProvider } from '../../../middleware/providerAuth.js';
import {
  getOwnCategories,
  getOwnCategoryById,
  createOwnCategory,
  updateOwnCategory,
  deleteOwnCategory
} from '../../../controllers/provider_side/catalog/categoryController.js';

const router = express.Router();

router.use(protect, restrictTo('provider'), loadProvider);

// List every category owned by the authenticated provider.
router.get('/', getOwnCategories);

// Create a new category for the authenticated provider.
router.post('/', createOwnCategory);

// Fetch one category of the authenticated provider by its id.
router.get('/:id', getOwnCategoryById);

// Update a category of the authenticated provider.
router.put('/:id', updateOwnCategory);

// Delete a category of the authenticated provider.
router.delete('/:id', deleteOwnCategory);

export default router;
