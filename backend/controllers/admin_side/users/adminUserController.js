// Admin user controller. It exposes handlers to list and read users, create them
// and change their role, status or removal through the admin user service.

import * as adminUserService from '../../../services/admin_side/users/adminUserService.js';
import AppError from '../../../utils/AppError.js';

// Return all users with pagination and any applied filters.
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

// Return user activity and statistics for the admin view.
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

// Return a single user using the id from the request parameters.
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

// Create a new user from the request body.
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

// Change the role of an existing user.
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

// Activate or deactivate a user based on the isActive flag in the request body.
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

// Apply a bulk action such as activate or delete to the given list of users.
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
      // Build a response that also lists any ids that could not be processed.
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

// Remove a user identified by the id in the request parameters.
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
