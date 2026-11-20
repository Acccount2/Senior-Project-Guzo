// Route module for admin category writes.
// Mounted at /api/categories and uses the shared category controller.

import express from 'express';
import {
  createCategory,
  updateCategory,
  deleteCategory
} from '../../../controllers/admin_side/catalog/categoryController.js';

const router = express.Router();

// Write routes for categories
router.post('/', createCategory);
router.put('/:id', updateCategory);
router.delete('/:id', deleteCategory);

export default router;
