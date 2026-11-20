// Category routes for the public catalog.
// They list travel categories and return a single category by id.

import express from 'express';
import {
  getCategories,
  getCategoryById,
} from '../../../controllers/user_side/catalog/categoryController.js';

const router = express.Router();

// List all categories.
router.get('/', getCategories);

// Get a single category by its id.
router.get('/:id', getCategoryById);

export default router;
