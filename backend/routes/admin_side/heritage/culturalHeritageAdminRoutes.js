// Route module for admin cultural heritage management.
// Mounted at /api/admin/cultural-heritage.
// Every route requires an authenticated admin and several accept image uploads.

import express from 'express';
import {
  getCulturalHeritageById,
  createCulturalHeritage,
  updateCulturalHeritage,
  deleteCulturalHeritage,
  togglePublishCulturalHeritage,
  toggleFeatureCulturalHeritage
} from '../../../controllers/admin_side/heritage/culturalHeritageAdminController.js';
import { protect, restrictTo } from '../../../middleware/auth.js';
import uploadHeritage from '../../../middleware/uploadHeritage.js';

const router = express.Router();

// Guard every route in this file with the admin check
router.use(protect, restrictTo('admin'));

// Read a single cultural heritage item by its identifier
router.get('/:id', getCulturalHeritageById);

// Create a cultural heritage item. Uploaded images are handled by the middleware.
router.post('/', uploadHeritage.array('images', 10), createCulturalHeritage);

// Update a cultural heritage item, allowing new images to be uploaded.
router.put('/:id', uploadHeritage.array('images', 10), updateCulturalHeritage);

// Remove a cultural heritage item by its identifier
router.delete('/:id', deleteCulturalHeritage);

// Flip the published flag of a cultural heritage item
router.patch('/:id/publish', togglePublishCulturalHeritage);

// Flip the featured flag of a cultural heritage item
router.patch('/:id/feature', toggleFeatureCulturalHeritage);

export default router;
