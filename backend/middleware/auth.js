// Authentication middleware.
// It verifies the short lived access token from the Authorization header,
// confirms the account is still active and that the token has not been revoked
// through a token version bump.

import jwt from 'jsonwebtoken';
import User from '../models/users/UserModel.js';

// Loads the account behind an access token and enforces its validity.
const resolveUser = async (token) => {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  // Only access tokens may be used to authorize API calls.
  if (decoded.type !== 'access') return null;

  const user = await User.findById(decoded.id).select('-password');
  if (!user || !user.isActive) return null;

  // A bumped token version means every earlier access token is revoked.
  if ((user.tokenVersion || 0) !== (decoded.ver || 0)) return null;

  return user;
};

export const authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    const user = await resolveUser(token);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Your session is no longer valid. Please sign in again.'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Your session is no longer valid. Please sign in again.'
    });
  }
};

export const optionalAuthenticate = async (req, _res, next) => {
  const raw = req.header('Authorization');
  if (!raw) return next();
  const token = raw.replace('Bearer ', '');
  if (!token) return next();
  try {
    const user = await resolveUser(token);
    if (user) {
      req.user = user;
    }
  } catch (e) {
    // Optional auth stays silent and simply treats the caller as anonymous.
  }
  next();
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Insufficient permissions.'
      });
    }
    next();
  };
};

// Alias for authenticate (commonly used name)
export const protect = authenticate;

// Alias for authorize (commonly used name)
export const restrictTo = (...roles) => {
  return authorize(...roles);
};
