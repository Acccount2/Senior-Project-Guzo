// Authentication routes for the user side.
// They cover registration, login, session refresh and logout, password
// recovery, Google sign in, profile management and favorites.

import express from 'express';
import { registerTemp, resendCode, verifyCode, login, refresh, logout, forgotPassword, resetPassword, uploadPhoto, getProfile, updateProfile, changePassword, addToFavorites, removeFromFavorites, addTourToFavorites, removeTourFromFavorites } from '../../../controllers/user_side/users/authController.js';
import { issueSession, getRefreshCookieMaxAge } from '../../../services/user_side/users/authService.js';
import { setRefreshCookie } from '../../../utils/authCookies.js';
import { authLimiter, emailLimiter } from '../../../middleware/authRateLimiter.js';
import { authenticate } from '../../../middleware/auth.js';
import { body } from 'express-validator';
import validate from '../../../utils/validate.js';
import upload from '../../../config/uploadCloudinary.js';
import passport from 'passport';

const router = express.Router();

// Public routes that do not need a login.

// Start registration by storing a temporary account and sending a code.
router.post('/register-temp',
  emailLimiter,
  [
    body('firstName').isString().trim().notEmpty(),
    body('lastName').isString().trim().notEmpty(),
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }),
  ],
  validate,
  registerTemp
);

// Reissue a verification code for a pending registration.
router.post('/resend-code',
  emailLimiter,
  [
    body('tempUserId').isString().notEmpty(),
  ],
  validate,
  resendCode
);

// Verify the code that was sent to the user and create the account.
router.post('/verify-code',
  authLimiter,
  [
    body('tempUserId').isString().notEmpty(),
    body('code').isString().trim().notEmpty(),
  ],
  validate,
  verifyCode
);

// Log in with email and password.
router.post('/login',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isString().notEmpty(),
  ],
  validate,
  login
);

// Exchange the refresh cookie for a new access token, rotating the cookie.
router.post('/refresh', refresh);

// Sign out by revoking the refresh token and clearing its cookie.
router.post('/logout', logout);

// Start the forgot password flow.
router.post("/forgot-password", emailLimiter, forgotPassword);

// Reset the password using the token from the email.
router.post("/reset-password/:token", authLimiter, resetPassword);

// Start the Google sign in flow.
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// Handle the Google callback. A session is issued and the refresh token is set
// as an httpOnly cookie before redirecting to the success page.
router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${process.env.FRONTEND_URL}/auth?error=google` }),
  async (req, res) => {
    try {
      if (!req.user) {
        return res.redirect(`${process.env.FRONTEND_URL}/auth?error=google`);
      }

      const { refreshToken } = await issueSession(req.user, {
        userAgent: req.headers['user-agent'] || null,
        ip: req.ip || null,
      });

      setRefreshCookie(res, refreshToken, getRefreshCookieMaxAge(false));
      return res.redirect(`${process.env.FRONTEND_URL}/auth/success`);
    } catch (error) {
      return res.redirect(`${process.env.FRONTEND_URL}/auth?error=google`);
    }
  }
);

// Protected routes. Everything below requires a logged in user.
router.use(authenticate);

// Read the current user profile.
router.get('/profile', getProfile);

// Upload or replace the profile avatar.
router.put("/profile/avatar", upload.single("avatar"), uploadPhoto);

// Update the current user profile.
router.put('/profile', updateProfile);

// Change the current user password.
router.put('/change-password',
  [
    body('currentPassword').isString().notEmpty(),
    body('newPassword').isLength({ min: 8 }),
  ],
  validate,
  changePassword
);

// Add a destination to favorites.
router.post('/favorites', addToFavorites);

// Remove a destination from favorites.
router.delete('/favorites/:destinationId', removeFromFavorites);

// Add a tour to favorites.
router.post('/favorites/tours', addTourToFavorites);

// Remove a tour from favorites.
router.delete('/favorites/tours/:tourId', removeTourFromFavorites);

export default router;
