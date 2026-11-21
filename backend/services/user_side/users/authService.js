// Authentication and user account service.
// It handles profile reads and updates, favorite management, password changes,
// the email verified registration flow and the login and password reset flows.
// Sessions use a short lived access token plus a rotating, server side refresh
// token so that any session can be revoked and stolen tokens can be detected.

import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../../../models/users/UserModel.js';
import TempUser from '../../../models/users/tempUser.js';
import RefreshToken from '../../../models/users/RefreshToken.js';
import Booking from '../../../models/bookings/Booking.js';
import sendEmail, { sendVerificationEmail } from '../../../utils/emailService.js';
import AppError from '../../../utils/AppError.js';

// Session and security tuning. Values are externalized so they can be changed
// in one place or overridden through the environment.
const ACCESS_TOKEN_TTL = process.env.JWT_ACCESS_EXPIRE || '15m';
const REFRESH_TOKEN_TTL_DAYS = Number(process.env.REFRESH_TOKEN_EXPIRE_DAYS) || 7;
const REMEMBER_ME_TTL_DAYS = Number(process.env.REFRESH_TOKEN_REMEMBER_DAYS) || 30;
const MAX_FAILED_LOGIN_ATTEMPTS = 5;
const ACCOUNT_LOCK_MS = 15 * 60 * 1000;
const MAX_VERIFICATION_ATTEMPTS = 5;
const VERIFICATION_TTL_MS = 10 * 60 * 1000;
const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

// Hashes a raw secret with SHA-256 so only the digest is stored at rest.
const sha256 = (value) => crypto.createHash('sha256').update(String(value)).digest('hex');

// Returns the refresh token lifetime in milliseconds for the remember me choice.
const refreshTtlMs = (remember) =>
  (remember ? REMEMBER_ME_TTL_DAYS : REFRESH_TOKEN_TTL_DAYS) * 24 * 60 * 60 * 1000;

// Exposes the refresh cookie lifetime so the controller keeps the cookie in sync.
export const getRefreshCookieMaxAge = (remember = false) => refreshTtlMs(remember);

// Rejects weak passwords so every flow enforces the same policy.
const assertStrongPassword = (password) => {
  if (!password || !PASSWORD_PATTERN.test(password)) {
    throw new AppError(
      'Password must be at least 8 characters and include an uppercase letter, a lowercase letter, a number and a symbol.',
      400
    );
  }
};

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

  // Reject the request when the account is missing or inactive to mirror the login rules
  if (!user || !user.isActive) {
    throw new AppError('User is not active or not found.', 401);
  }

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
// Every other active session is revoked so a stolen token cannot outlive the
// password change, while the caller's own session keeps working.
// Throws an AppError when both passwords are not supplied, the user is missing,
// the current password does not match or the new password is too weak.
export const changePassword = async (userId, payload = {}, currentRefreshToken = null) => {
  const { currentPassword, newPassword } = payload;

  if (!currentPassword || !newPassword) {
    throw new AppError('Please provide current and new password', 400);
  }

  assertStrongPassword(newPassword);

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
  user.passwordChangedAt = new Date();
  await user.save();

  // Invalidate every other device that is signed in
  await revokeOtherSessions(userId, currentRefreshToken);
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

// Signs a short lived access token that carries the user id, role and token
// version. The token version lets the server revoke every issued access token.
export const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, ver: user.tokenVersion || 0, type: 'access' },
    process.env.JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_TTL }
  );
};

// Creates and stores a rotating refresh token, returning only the raw value to
// the caller. The database keeps a hash so a leak cannot be replayed.
const createRefreshToken = async (user, meta = {}, remember = false) => {
  const rawToken = crypto.randomBytes(48).toString('hex');

  await RefreshToken.create({
    user: user._id,
    tokenHash: RefreshToken.hashToken(rawToken),
    expiresAt: new Date(Date.now() + refreshTtlMs(remember)),
    userAgent: meta.userAgent || null,
    ip: meta.ip || null
  });

  return rawToken;
};

// Issues a fresh session, returning a short lived access token and a refresh token.
export const issueSession = async (user, meta = {}, remember = false) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = await createRefreshToken(user, meta, remember);
  return { accessToken, refreshToken };
};

// Exchanges a valid refresh token for a new access token while rotating the
// refresh token. Reusing an already rotated token is treated as theft and
// revokes every active session for that user.
export const refreshSession = async (rawToken, meta = {}) => {
  if (!rawToken) {
    throw new AppError('No active session', 401);
  }

  const tokenHash = RefreshToken.hashToken(rawToken);
  const existing = await RefreshToken.findOne({ tokenHash });

  if (!existing) {
    throw new AppError('Your session has expired, please sign in again.', 401);
  }

  // A rotated or revoked token being presented again means the token leaked.
  if (existing.revokedAt) {
    await revokeAllSessions(existing.user);
    throw new AppError('Your session has expired, please sign in again.', 401);
  }

  if (existing.expiresAt < new Date()) {
    throw new AppError('Your session has expired, please sign in again.', 401);
  }

  const user = await User.findById(existing.user);
  if (!user || !user.isActive) {
    throw new AppError('Your session has expired, please sign in again.', 401);
  }

  // Rotate the refresh token and chain the old record to the new one.
  const newRawToken = crypto.randomBytes(48).toString('hex');
  const newHash = RefreshToken.hashToken(newRawToken);

  existing.revokedAt = new Date();
  existing.replacedByHash = newHash;
  await existing.save();

  await RefreshToken.create({
    user: user._id,
    tokenHash: newHash,
    expiresAt: new Date(Date.now() + refreshTtlMs(false)),
    userAgent: meta.userAgent || null,
    ip: meta.ip || null
  });

  return { user, accessToken: generateAccessToken(user), refreshToken: newRawToken };
};

// Revokes a single refresh token. Used on logout, where an unknown token is a no op.
export const revokeSession = async (rawToken) => {
  if (!rawToken) return;
  await RefreshToken.updateOne(
    { tokenHash: RefreshToken.hashToken(rawToken), revokedAt: null },
    { revokedAt: new Date() }
  );
};

// Revokes every active refresh token for a user except optionally the caller's
// own token, without invalidating the short lived access tokens in flight.
export const revokeOtherSessions = async (userId, currentRawToken = null) => {
  const filter = { user: userId, revokedAt: null };
  if (currentRawToken) {
    filter.tokenHash = { $ne: RefreshToken.hashToken(currentRawToken) };
  }
  await RefreshToken.updateMany(filter, { revokedAt: new Date() });
};

// Revokes every active session for a user and, by default, bumps the token
// version so all access tokens already issued are rejected immediately.
export const revokeAllSessions = async (userId, { invalidateAccessTokens = true } = {}) => {
  await RefreshToken.updateMany({ user: userId, revokedAt: null }, { revokedAt: new Date() });
  if (invalidateAccessTokens) {
    await User.updateOne({ _id: userId }, { $inc: { tokenVersion: 1 } });
  }
};

// Starts the email verified registration flow.
// To avoid leaking which emails are registered it always reports success, but
// only a genuinely new email receives a verification code.
export const registerTemp = async (payload = {}) => {
  const { firstName, lastName, email, password, phone, nationality } = payload;

  assertStrongPassword(password);

  // If the email already belongs to an account, do not reveal that and stop.
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return { tempUserId: null };
  }

  // Replace any earlier pending registration for the same email.
  await TempUser.deleteOne({ email });

  const verificationCode = crypto.randomInt(100000, 1000000).toString();

  const tempUser = await TempUser.create({
    firstName,
    lastName,
    email,
    password,
    phone,
    nationality,
    verificationCode: TempUser.hashCode(verificationCode),
    expiresAt: new Date(Date.now() + VERIFICATION_TTL_MS)
  });

  await sendVerificationEmail(email, verificationCode);

  return { tempUserId: tempUser._id };
};

// Reissues a verification code for a pending registration, invalidating the
// previous one. It stays silent about unknown ids to avoid enumeration.
export const resendVerificationCode = async (payload = {}) => {
  const { tempUserId } = payload;

  const tempUser = await TempUser.findById(tempUserId);
  if (!tempUser) return;

  const verificationCode = crypto.randomInt(100000, 1000000).toString();
  tempUser.verificationCode = TempUser.hashCode(verificationCode);
  tempUser.verificationAttempts = 0;
  tempUser.expiresAt = new Date(Date.now() + VERIFICATION_TTL_MS);
  await tempUser.save();

  await sendVerificationEmail(tempUser.email, verificationCode);
};

// Completes registration by checking the verification code against the temporary
// user. Attempts are capped and the code expires, so the six digit code cannot
// be brute forced. On success the real user is created and signed in.
export const verifyCode = async (payload = {}, meta = {}) => {
  const { tempUserId, code } = payload;

  const tempUser = await TempUser.findById(tempUserId);
  if (!tempUser) {
    throw new AppError('This verification session is invalid. Please register again.', 400);
  }

  if (tempUser.expiresAt < new Date()) {
    await TempUser.deleteOne({ _id: tempUser._id });
    throw new AppError('The verification code has expired. Please register again.', 400);
  }

  if (tempUser.verificationAttempts >= MAX_VERIFICATION_ATTEMPTS) {
    await TempUser.deleteOne({ _id: tempUser._id });
    throw new AppError('Too many incorrect attempts. Please register again.', 429);
  }

  if (tempUser.verificationCode !== TempUser.hashCode(code)) {
    tempUser.verificationAttempts += 1;
    await tempUser.save();
    throw new AppError('The verification code is incorrect.', 400);
  }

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

  const { accessToken, refreshToken } = await issueSession(user, meta);

  return {
    user: user.toJSON(),
    accessToken,
    refreshToken,
    redirectTo: user.role === 'admin' ? '/admin/dashboard' : user.role === 'provider' ? '/provider/dashboard' : null
  };
};

// Authenticates a user by email and password.
// Failed attempts are counted and the account is temporarily locked after
// several failures, while the response never reveals whether the email exists.
export const login = async (payload = {}, meta = {}) => {
  const { email, password, rememberMe } = payload;

  // Require both credentials before hitting the database
  if (!email || !password) {
    throw new AppError('Invalid credentials', 401);
  }

  // Load the user together with the password hash for comparison
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  // Refuse logins while the account is in its lock window.
  if (user.lockUntil && user.lockUntil > new Date()) {
    throw new AppError('Too many failed attempts. Please try again later.', 429);
  }

  if (!user.isActive) {
    throw new AppError('Invalid credentials', 401);
  }

  // Compare the submitted password with the stored hash
  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
    if (user.failedLoginAttempts >= MAX_FAILED_LOGIN_ATTEMPTS) {
      user.lockUntil = new Date(Date.now() + ACCOUNT_LOCK_MS);
      user.failedLoginAttempts = 0;
    }
    await user.save();
    throw new AppError('Invalid credentials', 401);
  }

  // The account must have a verified email before it can sign in.
  if (!user.emailVerified) {
    throw new AppError('Please verify your email address before signing in.', 403);
  }

  // Clear any prior lock state and record the successful login time
  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  user.lastLogin = new Date();
  await user.save();

  // Issue the session (access token plus rotating refresh token)
  const { accessToken, refreshToken } = await issueSession(user, meta, Boolean(rememberMe));

  // Return the safe user payload with the tokens and a role based redirect
  return {
    user: user.toJSON(),
    accessToken,
    refreshToken,
    redirectTo: user.role === 'admin' ? '/admin/dashboard' : user.role === 'provider' ? '/provider/dashboard' : null
  };
};

// Signs out a session by revoking its refresh token.
export const logout = async (rawToken) => {
  await revokeSession(rawToken);
};

// Starts the password reset flow for an account email.
// It stores a hashed, single use token with a one hour expiry and emails a link.
// It always reports success so registered emails cannot be enumerated.
export const forgotPassword = async (payload = {}) => {
  const { email } = payload;

  const user = await User.findOne({ email });
  if (!user) return;

  // Create a random reset token and store only its hash, valid for one hour
  const rawToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordTokenHash = sha256(rawToken);
  user.resetPasswordExpires = Date.now() + 60 * 60 * 1000;
  await user.save();

  // Build the frontend reset link that carries the raw token
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${rawToken}`;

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

// Resets the password using a valid, hashed reset token. Every active session is
// revoked afterwards so the account is signed out everywhere.
// Throws an AppError when the token is invalid or expired, or the password is weak.
export const resetPassword = async (token, password) => {
  assertStrongPassword(password);

  const user = await User.findOne({
    resetPasswordTokenHash: sha256(token),
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!user) throw new AppError('This reset link is invalid or has expired.', 400);

  user.password = password;
  user.passwordChangedAt = new Date();
  user.resetPasswordTokenHash = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  await revokeAllSessions(user._id);
};

// Stores the uploaded photo path on the user avatar and returns the updated user.
export const uploadPhoto = async (userId, filePath) => {
  const user = await User.findById(userId);
  user.avatar = filePath;
  await user.save();

  return user;
};
