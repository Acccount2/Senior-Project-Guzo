// Authentication controller for the user side.
// It exposes handlers for profile reading and updating, favorite management for
// destinations and tours, password and account recovery flows, registration
// with email verification, login, token creation and avatar upload. Business
// logic lives in the auth service and errors are mapped to HTTP responses.
//
// Session model: the response body carries a short lived access token while the
// rotating refresh token is delivered as an httpOnly cookie through the helpers
// in utils/authCookies.js. Internal server errors never leak raw messages.

import * as authService from '../../../services/user_side/users/authService.js';
import AppError from '../../../utils/AppError.js';
import { REFRESH_COOKIE_NAME, setRefreshCookie, clearRefreshCookie } from '../../../utils/authCookies.js';

// Builds the session metadata recorded against each refresh token.
const sessionMeta = (req) => ({
  userAgent: req.headers['user-agent'] || null,
  ip: req.ip || null,
});

// Maps a thrown error to an HTTP response. Known AppErrors keep their message
// while unexpected errors return a generic message so internals never leak.
const respondError = (res, error, fallbackMessage = 'Something went wrong.') => {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message
    });
  }
  return res.status(500).json({
    success: false,
    message: fallbackMessage
  });
};

// Return the profile of the authenticated user.
export const getProfile = async (req, res) => {
  try {
    const data = await authService.getProfile(req.user.id);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    respondError(res, error, 'Error fetching profile');
  }
};

// Add a destination to the favorites of the authenticated user.
export const addToFavorites = async (req, res) => {
  try {
    await authService.addToFavorites(req.user.id, req.body.destinationId);

    res.json({
      success: true,
      message: 'Destination added to favorites'
    });
  } catch (error) {
    respondError(res, error, 'Error adding to favorites');
  }
};

// Add a tour to the favorites of the authenticated user.
export const addTourToFavorites = async (req, res) => {
  try {
    await authService.addTourToFavorites(req.user.id, req.body.tourId);

    res.json({
      success: true,
      message: 'Tour added to favorites'
    });
  } catch (error) {
    respondError(res, error, 'Error adding to favorites');
  }
};

// Update the profile of the authenticated user.
export const updateProfile = async (req, res) => {
  try {
    const data = await authService.updateProfile(req.user.id, req.body);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data
    });
  } catch (error) {
    respondError(res, error, 'Error updating profile');
  }
};

// Change the password of the authenticated user. Other sessions are revoked.
export const changePassword = async (req, res) => {
  try {
    await authService.changePassword(
      req.user.id,
      req.body,
      req.cookies?.[REFRESH_COOKIE_NAME] || null
    );

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    respondError(res, error, 'Error changing password');
  }
};

// Remove a destination from the favorites of the authenticated user.
export const removeFromFavorites = async (req, res) => {
  try {
    await authService.removeFromFavorites(req.user.id, req.params.destinationId);

    res.json({
      success: true,
      message: 'Destination removed from favorites'
    });
  } catch (error) {
    respondError(res, error, 'Error removing from favorites');
  }
};

// Remove a tour from the favorites of the authenticated user.
export const removeTourFromFavorites = async (req, res) => {
  try {
    await authService.removeTourFromFavorites(req.user.id, req.params.tourId);

    res.json({
      success: true,
      message: 'Tour removed from favorites'
    });
  } catch (error) {
    respondError(res, error, 'Error removing from favorites');
  }
};

// Register a user temporarily and send a verification code before the account is created.
// The response stays neutral so registered emails cannot be enumerated.
export const registerTemp = async (req, res) => {
  try {
    const { tempUserId } = await authService.registerTemp(req.body);

    res.status(201).json({
      success: true,
      message: 'If this email can be registered, a verification code has been sent.',
      tempUserId
    });
  } catch (error) {
    respondError(res, error, 'Registration failed');
  }
};

// Reissue a verification code for a pending registration.
export const resendCode = async (req, res) => {
  try {
    await authService.resendVerificationCode(req.body);

    res.json({
      success: true,
      message: 'If the details are valid, a new verification code has been sent.'
    });
  } catch (error) {
    respondError(res, error, 'Unable to resend the verification code');
  }
};

// Verify the emailed code and create the user account, signing the user in.
export const verifyCode = async (req, res) => {
  try {
    const data = await authService.verifyCode(req.body, sessionMeta(req));

    setRefreshCookie(res, data.refreshToken, authService.getRefreshCookieMaxAge(false));

    res.status(201).json({
      success: true,
      message: 'User verified and created',
      data: {
        user: data.user,
        accessToken: data.accessToken,
        redirectTo: data.redirectTo
      }
    });
  } catch (error) {
    respondError(res, error, 'Verification failed');
  }
};

// Authenticate a user and return the session details.
export const login = async (req, res) => {
  try {
    const data = await authService.login(req.body, sessionMeta(req));

    setRefreshCookie(res, data.refreshToken, authService.getRefreshCookieMaxAge(Boolean(req.body.rememberMe)));

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: data.user,
        accessToken: data.accessToken,
        redirectTo: data.redirectTo
      }
    });
  } catch (error) {
    respondError(res, error, 'Login failed');
  }
};

// Exchange the refresh cookie for a new access token, rotating the cookie.
export const refresh = async (req, res) => {
  try {
    const data = await authService.refreshSession(
      req.cookies?.[REFRESH_COOKIE_NAME] || null,
      sessionMeta(req)
    );

    setRefreshCookie(res, data.refreshToken, authService.getRefreshCookieMaxAge(false));

    res.json({
      success: true,
      data: {
        user: data.user.toJSON(),
        accessToken: data.accessToken
      }
    });
  } catch (error) {
    clearRefreshCookie(res);
    respondError(res, error, 'Your session has expired, please sign in again.');
  }
};

// Sign out by revoking the refresh token and clearing its cookie.
export const logout = async (req, res) => {
  try {
    await authService.logout(req.cookies?.[REFRESH_COOKIE_NAME] || null);
  } catch (error) {
    // Logout is best effort: the cookie is cleared regardless.
  }
  clearRefreshCookie(res);
  res.json({ success: true, message: 'Logged out successfully' });
};

// Start the password recovery flow by sending a reset email.
export const forgotPassword = async (req, res) => {
  try {
    await authService.forgotPassword(req.body);

    res.json({ success: true, message: 'If an account uses that email, a reset link has been sent.' });
  } catch (error) {
    respondError(res, error, 'Unable to process the password reset request');
  }
};

// Complete the password recovery flow using the token from the email link.
export const resetPassword = async (req, res) => {
  try {
    await authService.resetPassword(req.params.token, req.body.password);

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    respondError(res, error, 'Unable to reset the password');
  }
};

// Store a new avatar image for the authenticated user.
export const uploadPhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const data = await authService.uploadPhoto(req.user.id, req.file.path);

    res.json({ success: true, message: 'Avatar updated', data });
  } catch (error) {
    respondError(res, error, 'Error uploading avatar');
  }
};
