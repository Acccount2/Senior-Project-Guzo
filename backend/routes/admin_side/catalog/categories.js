import express from 'express';
import {
  createCategory,
  updateCategory,
  deleteCategory
} from '../../../controllers/admin_side/catalog/categoryController.js';

const router = express.Router();

router.post('/', createCategory);
router.put('/:id', updateCategory);
router.delete('/:id', deleteCategory);

export default router;
