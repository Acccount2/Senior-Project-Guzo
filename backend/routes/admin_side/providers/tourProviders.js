// Route module for admin tour provider management.
// Mounted at /api/admin/tour-providers.
// Read routes are public while create, update and delete routes are guarded.

import express from 'express';
import {
  getProviders,
  getProviderById,
  createProvider,
  updateProvider,
  deleteProvider,
  getProviderStats,
  exportProviders,
  verifyProvider
} from '../../../controllers/admin_side/providers/tourProviderController.js';
import { authenticate, authorize } from '../../../middleware/auth.js';

const router = express.Router();

// List all active providers with optional search, status and sort filters
router.get('/', getProviders);

// Aggregate the provider totals, the verified count and the average rating
router.get('/stats', getProviderStats);

// Export every provider record without any filter
router.get('/export', exportProviders);

// Mark a single provider as verified, requires an admin
router.patch('/:id/verify', authenticate, authorize('admin'), verifyProvider);

// Read a single provider by its identifier
router.get('/:id', getProviderById);

// Create a tour provider and its linked login account, requires an admin
router.post('/create', authenticate, authorize('admin'), createProvider);

// Update a provider, allowed for its owner or an admin
router.put('/:id', authenticate, updateProvider);

// Delete a provider together with its linked user account, requires an admin
router.delete('/:id', authenticate, authorize('admin'), deleteProvider);

export default router;
