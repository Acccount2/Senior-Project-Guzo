// Route module for admin user management.
// Mounted at /api/admin/users and every route requires an admin token.

import express from 'express';
import { getAllUsers, getUserById, createUser, updateUserRole, updateUserStatus, deleteUser, bulkUpdateUsers, getUserActivity } from '../../../controllers/admin_side/users/adminUserController.js';
import { protect, restrictTo } from '../../../middleware/auth.js';

const router = express.Router();

// Every route requires an authenticated admin
router.use(protect);
router.use(restrictTo('admin'));

// User management routes for listing, reading, creating and updating users
router.get('/', getAllUsers);
router.get('/activity', getUserActivity);
router.get('/:id', getUserById);
router.post('/', createUser);
router.patch('/:id/role', updateUserRole);
router.patch('/:id/status', updateUserStatus);
router.delete('/:id', deleteUser);
router.patch('/bulk', bulkUpdateUsers);

export default router;
