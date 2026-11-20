// services/adminUserService.js
import User from '../../../models/users/UserModel.js';
import mongoose from 'mongoose';
import AppError from '../../../utils/AppError.js';

// Get all users with pagination and filters
export const getAllUsers = async (query = {}) => {
  const {
    page = 1,
    limit = 10,
    search = '',
    role = '',
    isActive = '',
    emailVerified = '',
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = query;

  // Build filter object
  const filter = {};

  if (search) {
    filter.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }

  if (role) filter.role = role;
  if (isActive !== '') filter.isActive = isActive === 'true';
  if (emailVerified !== '') filter.emailVerified = emailVerified === 'true';

  // Build sort object
  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Get users with pagination
  const users = await User.find(filter)
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit))
    .select('-password')
    .populate('preferences.favoriteDestinations', 'name')
    .populate('preferences.favoriteTours', 'name');

  // Get total count
  const total = await User.countDocuments(filter);

  // Get statistics
  const stats = await User.aggregate([
    {
      $group: {
        _id: null,
        totalUsers: { $sum: 1 },
        activeUsers: { $sum: { $cond: ['$isActive', 1, 0] } },
        verifiedUsers: { $sum: { $cond: ['$emailVerified', 1, 0] } },
        adminUsers: { $sum: { $cond: [{ $eq: ['$role', 'admin'] }, 1, 0] } },
        regularUsers: { $sum: { $cond: [{ $eq: ['$role', 'user'] }, 1, 0] } }
      }
    }
  ]);

  return {
    users,
    pagination: {
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      totalItems: total,
      itemsPerPage: parseInt(limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1
    },
    stats: stats[0] || {
      totalUsers: 0,
      activeUsers: 0,
      verifiedUsers: 0,
      adminUsers: 0,
      regularUsers: 0
    }
  };
};

// Get user activity/statistics
export const getUserActivity = async (query = {}) => {
  const { period = '7d' } = query;

  // Calculate date range
  const now = new Date();
  let startDate;

  switch (period) {
    case '24h':
      startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      break;
    case '7d':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case '30d':
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    default:
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  }

  // Get user registrations over time
  const registrations = await User.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$createdAt"
          }
        },
        count: { $sum: 1 }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);

  // Get active users (users who logged in recently)
  const activeUsers = await User.aggregate([
    {
      $match: {
        lastLogin: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$lastLogin"
          }
        },
        count: { $sum: 1 }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);

  return {
    registrations,
    activeUsers,
    period
  };
};

// Get user by ID
export const getUserById = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid user ID', 400);
  }

  const user = await User.findById(id)
    .select('-password')
    .populate('preferences.favoriteDestinations', 'name images location')
    .populate('preferences.favoriteTours', 'name images destination price');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return user;
};

// Create user
export const createUser = async (payload = {}) => {
  const { firstName, lastName, email, password, phone, role = 'user' } = payload;

  if (!firstName || !lastName || !email || !password) {
    throw new AppError('First name, last name, email, and password are required', 400);
  }

  if (!['user', 'provider', 'admin'].includes(role)) {
    throw new AppError('Invalid role. Must be user, provider, or admin', 400);
  }

  if (password.length < 6) {
    throw new AppError('Password must be at least 6 characters', 400);
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new AppError('A user with this email already exists', 409);
  }

  const created = await User.create({
    firstName,
    lastName,
    email,
    password,
    phone,
    role,
    emailVerified: true,
  });

  return await User.findById(created._id).select('-password');
};

// Update user role
export const updateUserRole = async (id, role) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid user ID', 400);
  }

  if (!['user', 'provider', 'admin'].includes(role)) {
    throw new AppError('Invalid role. Must be user, provider, or admin', 400);
  }

  const user = await User.findByIdAndUpdate(
    id,
    { role },
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return user;
};

// Update user status (active/inactive)
export const updateUserStatus = async (id, isActive) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid user ID', 400);
  }

  const user = await User.findByIdAndUpdate(
    id,
    { isActive: Boolean(isActive) },
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return user;
};

// Bulk update users
export const bulkUpdateUsers = async (userIds, action, value) => {
  if (!Array.isArray(userIds) || userIds.length === 0) {
    throw new AppError('User IDs array is required', 400);
  }

  // Validate all user IDs
  const invalidIds = userIds.filter(id => !mongoose.Types.ObjectId.isValid(id));
  if (invalidIds.length > 0) {
    const error = new AppError('Invalid user IDs found', 400);
    error.invalidIds = invalidIds;
    throw error;
  }

  let updateData = {};
  let message = '';

  switch (action) {
    case 'activate':
      updateData = { isActive: true };
      message = 'Users activated successfully';
      break;
    case 'deactivate':
      updateData = { isActive: false };
      message = 'Users deactivated successfully';
      break;
    case 'updateRole':
      if (!['user', 'provider', 'admin'].includes(value)) {
        throw new AppError('Invalid role', 400);
      }
      updateData = { role: value };
      message = 'User roles updated successfully';
      break;
    case 'delete': {
      // Don't allow deletion of admin users
      const adminUsers = await User.find({
        _id: { $in: userIds },
        role: 'admin'
      }).select('_id');

      if (adminUsers.length > 0) {
        throw new AppError('Cannot delete admin users', 403);
      }

      const deleteResult = await User.deleteMany({ _id: { $in: userIds } });
      return {
        message: 'Users deleted successfully',
        data: { deletedCount: deleteResult.deletedCount }
      };
    }
    default:
      throw new AppError('Invalid action', 400);
  }

  const result = await User.updateMany(
    { _id: { $in: userIds } },
    updateData
  );

  return {
    message,
    data: {
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount
    }
  };
};

// Delete user
export const deleteUser = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid user ID', 400);
  }

  // Don't allow deletion of admin users
  const user = await User.findById(id);
  if (user && user.role === 'admin') {
    throw new AppError('Cannot delete admin users', 403);
  }

  const deletedUser = await User.findByIdAndDelete(id);

  if (!deletedUser) {
    throw new AppError('User not found', 404);
  }

  return deletedUser;
};
