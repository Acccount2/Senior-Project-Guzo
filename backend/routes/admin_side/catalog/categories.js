// Route module for admin category writes.
// Mounted at /api/categories and uses the shared category controller.

import express from 'express';
import { protect, restrictTo } from '../../../middleware/auth.js';
import {
  createCategory,
  updateCategory,
  deleteCategory
} from '../../../controllers/admin_side/catalog/categoryController.js';

const router = express.Router();

// Every write in this file requires an authenticated admin.
router.use(protect, restrictTo('admin'));

// Write routes for categories
router.post('/', createCategory);
router.put('/:id', updateCategory);
router.delete('/:id', deleteCategory);

export default router;
