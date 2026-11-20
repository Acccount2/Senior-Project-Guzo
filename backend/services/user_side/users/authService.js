// Authentication and user account service.
// It handles profile reads and updates, favorite management, password changes,
// the email verified registration flow and the login and password reset flows.

import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../../../models/users/UserModel.js';
import TempUser from '../../../models/users/tempUser.js';
import Booking from '../../../models/bookings/Booking.js';
import sendEmail, { sendVerificationEmail } from '../../../utils/emailService.js';
import AppError from '../../../utils/AppError.js';

// Returns the signed in user profile enriched with stats and cleaned favorites.
// It counts the tours the user already visited through paid past bookings,
// removes dangling favorite references and adds favorite counters.
// Throws an AppError when the user is missing or inactive.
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

  // Count the distinct tours the user already visited from paid past bookings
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

  // Attach the visited places count to the response object
  const userObject = user.toObject();
  userObject.visitedPlacesCount = visitedPlacesCount;

  // Remove dangling favorite entries and compute the favorite counters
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

  // Reject the request when the account is missing or inactive to mirror the login rules
  if (!user || !user.isActive) {
    throw new AppError('User is not active or not found.', 401);
  }

  return userObject;
};

// Adds a destination to the user favorites when it is not already saved.
export const addToFavorites = async (userId, destinationId) => {
  const user = await User.findById(userId);

  // Ensure the preferences and favorite list containers exist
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

// Adds a tour to the user favorites when it is not already saved.
export const addTourToFavorites = async (userId, tourId) => {
  const user = await User.findById(userId);

  // Ensure the preferences and favorite list containers exist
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

// Updates the allowed profile fields of a user and returns the updated document.
// Only a fixed set of fields is accepted and unknown fields are ignored.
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

// Changes the password of a user after verifying the current one.
// Throws an AppError when both passwords are not supplied, the user is missing
// or the current password does not match.
export const changePassword = async (userId, payload = {}) => {
  const { currentPassword, newPassword } = payload;

  if (!currentPassword || !newPassword) {
    throw new AppError('Please provide current and new password', 400);
  }

  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Confirm that the supplied current password matches the stored hash
  const isCurrentPasswordValid = await user.comparePassword(currentPassword);
  if (!isCurrentPasswordValid) {
    throw new AppError('Current password is incorrect', 400);
  }

  // Store the new password, which the model hashes before saving
  user.password = newPassword;
  await user.save();
};

// Removes a destination from the user favorites.
export const removeFromFavorites = async (userId, destinationId) => {
  const user = await User.findById(userId);
  user.preferences.favoriteDestinations = user.preferences.favoriteDestinations.filter(
    id => id.toString() !== destinationId
  );
  await user.save();
};

// Removes a tour from the user favorites.
export const removeTourFromFavorites = async (userId, tourId) => {
  const user = await User.findById(userId);
  user.preferences.favoriteTours = (user.preferences.favoriteTours || []).filter(
    id => id.toString() !== tourId.toString()
  );
  await user.save();
};

// Signs and returns a JWT for the given user id using the configured secret and expiry.
export const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d'
  });
};

// Starts the email verified registration flow.
// It rejects the request when an account or a pending registration already uses the email,
// then stores a temporary user with a six digit verification code that expires after ten minutes
// and sends the code by email. The temporary user id is returned so verification can continue.
export const registerTemp = async (payload = {}) => {
  const { firstName, lastName, email, password, phone, nationality } = payload;

  // Block registration when the email is already taken by a real or temporary user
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
    // The code stays valid for ten minutes
    expiresAt: new Date(Date.now() + 10 * 60 * 1000)
  });

  await sendVerificationEmail(email, verificationCode);

  return { tempUserId: tempUser._id };
};

// Completes registration by checking the verification code against the temporary user.
// On success a real user is created, marked active and email verified, the temporary
// record is deleted and an auth token is returned together with the user.
// Throws an AppError when the temporary user is missing, the code expired or the code is wrong.
export const verifyCode = async (payload = {}) => {
  const { tempUserId, code } = payload;

  const tempUser = await TempUser.findById(tempUserId);
  if (!tempUser) throw new AppError('Temp user not found', 404);
  if (tempUser.expiresAt < new Date()) throw new AppError('Verification code expired', 400);
  if (tempUser.verificationCode !== code) throw new AppError('Wrong verification code', 400);

  // Create the permanent user account from the verified temporary data
  const { firstName, lastName, email, password, phone, nationality } = tempUser;
  const user = await User.create({
    firstName,
    lastName,
    email,
    password,
    phone,
    nationality,
    isActive: true,
    emailVerified: true
  });

  // Remove the temporary registration record
  await TempUser.deleteOne({ _id: tempUserId });

  const token = generateToken(user._id);
  return { user, token };
};

// Authenticates a user by email and password.
// It loads the password hash, rejects inactive accounts and wrong passwords,
// records the last login time and returns the user, a token and a dashboard redirect hint.
export const login = async (payload = {}) => {
  const { email, password } = payload;

  // Require both credentials before hitting the database
  if (!email || !password) {
    throw new AppError('Please provide email and password', 400);
  }

  // Load the user together with the password hash for comparison
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  if (!user.isActive) {
    throw new AppError('Account is deactivated', 401);
  }

  // Compare the submitted password with the stored hash
  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    throw new AppError('Invalid credentials', 401);
  }

  // Record the successful login time
  user.lastLogin = new Date();
  await user.save();

  // Issue an auth token for the session
  const token = generateToken(user._id);

  // Return the safe user payload with the token and a role based redirect
  return {
    user: user.toJSON(),
    token,
    redirectTo: user.role === 'admin' ? '/admin/dashboard' : user.role === 'provider' ? '/provider/dashboard' : null
  };
};

// Starts the password reset flow for an account email.
// It stores a random reset token with a one hour expiry and emails a reset link.
// Throws an AppError when no account uses the email.
export const forgotPassword = async (payload = {}) => {
  const { email } = payload;

  const user = await User.findOne({ email });
  if (!user) throw new AppError('No account with that email', 404);

  // Create a random reset token valid for one hour
  const token = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = token;
  user.resetPasswordExpires = Date.now() + 60 * 60 * 1000;
  await user.save();

  // Build the frontend reset link that carries the token
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`;

  // Email the reset link to the user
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

// Resets the password using a valid reset token.
// The token and expiry fields are cleared after the new password is saved.
// Throws an AppError when the token is invalid or expired.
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

// Stores the uploaded photo path on the user avatar and returns the updated user.
export const uploadPhoto = async (userId, filePath) => {
  const user = await User.findById(userId);
  user.avatar = filePath;
  await user.save();

  return user;
};
