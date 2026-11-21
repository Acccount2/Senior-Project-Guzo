// Public cultural heritage routes.
// They list published cultural heritage items and return a single item by id.

import express from 'express';
import {
  getCulturalHeritageList,
  getCulturalHeritageById
} from '../../../controllers/user_side/heritage/culturalHeritageController.js';

const router = express.Router();

// List cultural heritage items with optional filters for category, region,
// featured flag, search text and pagination.
router.get('/', getCulturalHeritageList);

// Return a single published cultural heritage item by id.
router.get('/:id', getCulturalHeritageById);

export default router;
