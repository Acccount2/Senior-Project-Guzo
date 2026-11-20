// controllers/adminUserController.js
import * as adminUserService from '../../../services/admin_side/users/adminUserService.js';
import AppError from '../../../utils/AppError.js';

// Get all users with pagination and filters
export const getAllUsers = async (req, res) => {
  try {
    const data = await adminUserService.getAllUsers(req.query);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
};

// Get user activity/statistics
export const getUserActivity = async (req, res) => {
  try {
    const data = await adminUserService.getUserActivity(req.query);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user activity',
      error: error.message
    });
  }
};

// Get user by ID
export const getUserById = async (req, res) => {
  try {
    const data = await adminUserService.getUserById(req.params.id);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error fetching user',
      error: error.message
    });
  }
};

// Create user
export const createUser = async (req, res) => {
  try {
    const data = await adminUserService.createUser(req.body);

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error creating user',
      error: error.message
    });
  }
};

// Update user role
export const updateUserRole = async (req, res) => {
  try {
    const data = await adminUserService.updateUserRole(req.params.id, req.body.role);

    res.json({
      success: true,
      message: 'User role updated successfully',
      data
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error updating user role',
      error: error.message
    });
  }
};

// Update user status (active/inactive)
export const updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;
    const data = await adminUserService.updateUserStatus(req.params.id, isActive);

    res.json({
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      data
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error updating user status',
      error: error.message
    });
  }
};

// Bulk update users
export const bulkUpdateUsers = async (req, res) => {
  try {
    const { userIds, action, value } = req.body;
    const result = await adminUserService.bulkUpdateUsers(userIds, action, value);

    res.json({
      success: true,
      message: result.message,
      data: result.data
    });
  } catch (error) {
    if (error instanceof AppError) {
      const body = {
        success: false,
        message: error.message
      };
      if (error.invalidIds) {
        body.invalidIds = error.invalidIds;
      }
      return res.status(error.statusCode).json(body);
    }
    res.status(500).json({
      success: false,
      message: 'Error updating users',
      error: error.message
    });
  }
};

// Delete user
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    await adminUserService.deleteUser(id);

    res.json({
      success: true,
      message: 'User deleted successfully',
      data: { id }
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error deleting user',
      error: error.message
    });
  }
};
