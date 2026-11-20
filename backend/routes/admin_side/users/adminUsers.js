import express from 'express';
import { getAllUsers, getUserById, createUser, updateUserRole, updateUserStatus, deleteUser, bulkUpdateUsers, getUserActivity } from '../../../controllers/admin_side/users/adminUserController.js';
import { protect, restrictTo } from '../../../middleware/auth.js';

const router = express.Router();

// Protect all routes - only authenticated users
router.use(protect);

// Restrict all routes to admin only
router.use(restrictTo('admin'));

// User management routes
router.get('/', getAllUsers);
router.get('/activity', getUserActivity);
router.get('/:id', getUserById);
router.post('/', createUser);
router.patch('/:id/role', updateUserRole);
router.patch('/:id/status', updateUserStatus);
router.delete('/:id', deleteUser);
router.patch('/bulk', bulkUpdateUsers);

export default router;
