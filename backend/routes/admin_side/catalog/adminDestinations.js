import express from 'express';
import {
  getAdminDestinations,
  getAdminDestinationById,
  createAdminDestination,
  updateAdminDestination,
  deleteAdminDestination,
  getFeaturedDestinations,
  toggleFeaturedDestination,
  updateFeaturedOrder,
  searchDestinationByName
} from '../../../controllers/admin_side/catalog/adminDestinationsController.js';
import upload from '../../../config/uploadCloudinary.js';

const router = express.Router();

router.get('/', getAdminDestinations);
router.get('/featured', getFeaturedDestinations); 
router.get('/search', searchDestinationByName);
router.get('/:id', getAdminDestinationById);
router.post('/create', upload.array('images', 10), createAdminDestination);
router.put('/:id', upload.array('images', 10), updateAdminDestination);
router.patch('/:id/toggle-featured', toggleFeaturedDestination); // New route
router.patch('/update-featured-order', updateFeaturedOrder); 
router.delete('/:id', deleteAdminDestination);

export default router;
