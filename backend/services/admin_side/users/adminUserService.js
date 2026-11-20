// Admin user service.
// Provides user management for the admin panel such as filtered listing,
// activity reporting, creation, role and status changes, bulk updates and deletion.
import User from '../../../models/users/UserModel.js';
import mongoose from 'mongoose';
import AppError from '../../../utils/AppError.js';

// Return a paginated and filtered user list together with summary statistics.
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

  // Build the filter conditions from the supplied options.
  const filter = {};

  // Apply a case insensitive search on the name fields and email.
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

  // Build the sort object from the requested field and direction.
  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  // Convert the page and limit into a skip offset.
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const users = await User.find(filter)
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit))
    .select('-password')
    .populate('preferences.favoriteDestinations', 'name')
    .populate('preferences.favoriteTours', 'name');

  const total = await User.countDocuments(filter);

  // Aggregate the account totals used by the summary cards.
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
    // Fall back to zeroed statistics when the collection is empty.
    stats: stats[0] || {
      totalUsers: 0,
      activeUsers: 0,
      verifiedUsers: 0,
      adminUsers: 0,
      regularUsers: 0
    }
  };
};

// Return the registration and login activity series for the requested period.
export const getUserActivity = async (query = {}) => {
  const { period = '7d' } = query;

  // Resolve the period code into a concrete start date, defaulting to seven days.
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

  // Count new registrations per day inside the window.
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

  // Count users who logged in per day inside the window.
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

// Return a single user by id with the password removed and favorites populated.
// Throws an AppError when the id is malformed or the user is missing.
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

// Validate the payload, create a user and return the stored document without the password.
// Throws an AppError when a required field is missing, the role is invalid, the password is too short or the email is taken.
export const createUser = async (payload = {}) => {
  const { firstName, lastName, email, password, phone, role = 'user' } = payload;

  // Reject a payload that misses any required field.
  if (!firstName || !lastName || !email || !password) {
    throw new AppError('First name, last name, email, and password are required', 400);
  }

  if (!['user', 'provider', 'admin'].includes(role)) {
    throw new AppError('Invalid role. Must be user, provider, or admin', 400);
  }

  // Enforce the minimal password length.
  if (password.length < 6) {
    throw new AppError('Password must be at least 6 characters', 400);
  }

  // Block duplicate accounts that share the same email.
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

// Change the role of a user and return the updated document.
// Throws an AppError when the id is malformed, the role is invalid or the user is missing.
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

// Activate or deactivate a user and return the updated document.
// Throws an AppError when the id is malformed or the user is missing.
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

// Apply a bulk action to many users at once and return the affected counts.
// Throws an AppError when the id list is empty, invalid or the action is not allowed.
export const bulkUpdateUsers = async (userIds, action, value) => {
  if (!Array.isArray(userIds) || userIds.length === 0) {
    throw new AppError('User IDs array is required', 400);
  }

  // Validate every id before the bulk operation runs.
  const invalidIds = userIds.filter(id => !mongoose.Types.ObjectId.isValid(id));
  if (invalidIds.length > 0) {
    const error = new AppError('Invalid user IDs found', 400);
    error.invalidIds = invalidIds;
    throw error;
  }

  let updateData = {};
  let message = '';

  // Translate the requested action into the matching update payload.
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
      // Block the bulk delete when any target is an admin account.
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

// Delete a user by id.
// Throws an AppError when the id is malformed, the target is an admin or the user is missing.
export const deleteUser = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid user ID', 400);
  }

  // Block the delete when the target is an admin account.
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
