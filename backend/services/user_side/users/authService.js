// services/authService.js
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../../../models/users/UserModel.js';
import TempUser from '../../../models/users/tempUser.js';
import Booking from '../../../models/bookings/Booking.js';
import sendEmail, { sendVerificationEmail } from '../../../utils/emailService.js';
import AppError from '../../../utils/AppError.js';

// Get current user profile
export const getProfile = async (userId) => {
  const user = await User.findById(userId)
    .populate({
      path: 'preferences.favoriteDestinations',
      select: 'name images location category ratingAvg ratingCount',
      populate: {
        path: 'location',
        select: 'city region address'
      }
    })
    .populate({
      path: 'preferences.favoriteTours',
      model: 'Tour',
      select: 'name title images destination',
      populate: { path: 'destination', select: 'name' }
    });

  // Calculate visited places count
  const now = new Date();
  const visitedBookings = await Booking.find({
    user: userId,
    status: 'paid',
    'departure.date': { $lt: now }
  }).populate({
    path: 'departure',
    populate: {
      path: 'package',
      populate: {
        path: 'tour',
        select: 'name'
      }
    }
  });

  const visitedTours = new Set();
  visitedBookings.forEach(booking => {
    if (booking.departure?.package?.tour?.name) {
      visitedTours.add(booking.departure.package.tour.name);
    }
  });
  const visitedPlacesCount = visitedTours.size;

  // Add visitedPlacesCount to the user object before sending
  const userObject = user.toObject();
  userObject.visitedPlacesCount = visitedPlacesCount;

  // Sanitize favorites: remove dangling/null entries and compute counts
  if (!userObject.preferences) userObject.preferences = {};
  const prefs = userObject.preferences;
  const cleanedFavoriteDestinations = (prefs.favoriteDestinations || []).filter(d => d && d._id && d.name);
  const cleanedFavoriteTours = (prefs.favoriteTours || []).filter(t => t && t._id);
  userObject.preferences.favoriteDestinations = cleanedFavoriteDestinations;
  userObject.preferences.favoriteTours = cleanedFavoriteTours;
  userObject.preferences.favoriteCounts = {
    destinations: cleanedFavoriteDestinations.length,
    tours: cleanedFavoriteTours.length,
    total: cleanedFavoriteDestinations.length + cleanedFavoriteTours.length
  };

  // Add a check to ensure the user is active, consistent with the login logic
  if (!user || !user.isActive) {
    throw new AppError('User is not active or not found.', 401);
  }

  return userObject;
};

// Add destination to favorites
export const addToFavorites = async (userId, destinationId) => {
  const user = await User.findById(userId);

  // Initialize preferences and favoriteDestinations if they don't exist
  if (!user.preferences) {
    user.preferences = {};
  }
  if (!user.preferences.favoriteDestinations) {
    user.preferences.favoriteDestinations = [];
  }

  if (!user.preferences.favoriteDestinations.includes(destinationId)) {
    user.preferences.favoriteDestinations.push(destinationId);
    await user.save();
  }
};

// Add tour to favorites
export const addTourToFavorites = async (userId, tourId) => {
  const user = await User.findById(userId);

  // Initialize preferences and favoriteTours if they don't exist
  if (!user.preferences) {
    user.preferences = {};
  }
  if (!user.preferences.favoriteTours) {
    user.preferences.favoriteTours = [];
  }

  const hasTour = user.preferences.favoriteTours.some(id => id.toString() === tourId.toString());
  if (!hasTour) {
    user.preferences.favoriteTours.push(tourId);
    await user.save();
  }
};

// Update user profile
export const updateProfile = async (userId, body = {}) => {
  const allowedUpdates = [
    'firstName', 'lastName', 'phone', 'dateOfBirth',
    'nationality', 'bio', 'preferences'
  ];

  const updates = {};
  Object.keys(body).forEach(key => {
    if (allowedUpdates.includes(key)) {
      updates[key] = body[key];
    }
  });

  const user = await User.findByIdAndUpdate(
    userId,
    updates,
    { new: true, runValidators: true }
  ).populate({
      path: 'preferences.favoriteDestinations',
      select: 'name images location category ratingAvg ratingCount',
      populate: {
        path: 'location',
        select: 'city region address'
      }
    })
   .populate({
      path: 'preferences.favoriteTours',
      model: 'Tour',
      populate: { path: 'destination', select: 'name' }
    });

  return user;
};

// Change password
export const changePassword = async (userId, payload = {}) => {
  const { currentPassword, newPassword } = payload;

  if (!currentPassword || !newPassword) {
    throw new AppError('Please provide current and new password', 400);
  }

  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Verify current password
  const isCurrentPasswordValid = await user.comparePassword(currentPassword);
  if (!isCurrentPasswordValid) {
    throw new AppError('Current password is incorrect', 400);
  }

  // Update password
  user.password = newPassword;
  await user.save();
};

// Remove destination from favorites
export const removeFromFavorites = async (userId, destinationId) => {
  const user = await User.findById(userId);
  user.preferences.favoriteDestinations = user.preferences.favoriteDestinations.filter(
    id => id.toString() !== destinationId
  );
  await user.save();
};

// Remove tour from favorites
export const removeTourFromFavorites = async (userId, tourId) => {
  const user = await User.findById(userId);
  user.preferences.favoriteTours = (user.preferences.favoriteTours || []).filter(
    id => id.toString() !== tourId.toString()
  );
  await user.save();
};

// Generate JWT token
export const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d'
  });
};

// Temporary Registration before verification of email
export const registerTemp = async (payload = {}) => {
  const { firstName, lastName, email, password, phone, nationality } = payload;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  const existingTemp = await TempUser.findOne({ email });

  if (existingUser || existingTemp) {
    throw new AppError('User already exists with this email', 400);
  }

  const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

  const tempUser = await TempUser.create({
    firstName,
    lastName,
    email,
    password,
    phone,
    nationality,
    verificationCode,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 min expiry
  });

  await sendVerificationEmail(email, verificationCode);

  return { tempUserId: tempUser._id };
};

// Verify code and create user
export const verifyCode = async (payload = {}) => {
  const { tempUserId, code } = payload;

  const tempUser = await TempUser.findById(tempUserId);
  if (!tempUser) throw new AppError('Temp user not found', 404);
  if (tempUser.expiresAt < new Date()) throw new AppError('Verification code expired', 400);
  if (tempUser.verificationCode !== code) throw new AppError('Wrong verification code', 400);

  // create user
  const { firstName, lastName, email, password, phone, nationality } = tempUser;
  const user = await User.create({
    firstName,
    lastName,
    email,
    password,
    phone,
    nationality,
    isActive: true,
    emailVerified: true // Mark email as verified
  });

  // Delete temp user
  await TempUser.deleteOne({ _id: tempUserId });

  const token = generateToken(user._id);
  return { user, token };
};

// Login user
export const login = async (payload = {}) => {
  const { email, password } = payload;

  // Validate input
  if (!email || !password) {
    throw new AppError('Please provide email and password', 400);
  }

  // Find user and include password
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  if (!user.isActive) {
    throw new AppError('Account is deactivated', 401);
  }

  // Check password using the model method
  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    throw new AppError('Invalid credentials', 401);
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save();

  // Generate token
  const token = generateToken(user._id);

  // Create response data
  return {
    user: user.toJSON(),
    token,
    redirectTo: user.role === 'admin' ? '/admin/dashboard' : user.role === 'provider' ? '/provider/dashboard' : null
  };
};

// Forgot password
export const forgotPassword = async (payload = {}) => {
  const { email } = payload;

  const user = await User.findOne({ email });
  if (!user) throw new AppError('No account with that email', 404);

  // Generate token
  const token = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = token;
  user.resetPasswordExpires = Date.now() + 60 * 60 * 1000;
  await user.save();

  // Reset link
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`;

  // Send email
  await sendEmail({
    to: user.email,
    subject: 'Password Reset Request',
    html: `
      <h2>Reset Your Password</h2>
      <p>Click the link below to reset your password. This link is valid for 1 hour.</p>
      <a href="${resetUrl}" style="display:inline-block;padding:10px 20px;background:#10b981;color:white;text-decoration:none;border-radius:8px;">Reset Password</a>
      <p>If you didn’t request this, you can ignore this email.</p>`
  });
};

//Reset password
export const resetPassword = async (token, password) => {
  const user = await User.findOne({
    resetPasswordToken: token,
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!user) throw new AppError('Invalid or expired token', 400);

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
};

//Upload photo
export const uploadPhoto = async (userId, filePath) => {
  const user = await User.findById(userId);
  user.avatar = filePath;
  await user.save();

  return user;
};
