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

router.get('/', getOwnCategories);
router.post('/', createOwnCategory);
router.get('/:id', getOwnCategoryById);
router.put('/:id', updateOwnCategory);
router.delete('/:id', deleteOwnCategory);

export default router;
