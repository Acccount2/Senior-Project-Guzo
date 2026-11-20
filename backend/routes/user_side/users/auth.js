// Authentication routes for the user side.
// They cover registration, login, password recovery, Google sign in,
// profile management and favorites.

import express from 'express';
import { generateToken, registerTemp, verifyCode, login, forgotPassword, resetPassword, uploadPhoto, getProfile, updateProfile, changePassword, addToFavorites, removeFromFavorites, addTourToFavorites, removeTourFromFavorites } from '../../../controllers/user_side/users/authController.js';
import { authenticate } from '../../../middleware/auth.js';
import { body } from 'express-validator';
import User from '../../../models/users/UserModel.js';
import validate from '../../../utils/validate.js';
import upload from '../../../config/uploadCloudinary.js';
import passport from 'passport';

const router = express.Router();

// Public routes that do not need a login.

// Start registration by storing a temporary account and sending a code.
router.post('/register-temp',
  [
    body('firstName').isString().trim().notEmpty(),
    body('lastName').isString().trim().notEmpty(),
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
  ],
  validate,
  registerTemp
);

// Log in with email and password.
router.post('/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isString().notEmpty(),
  ],
  validate,
  login
);

// Verify the code that was sent to the user.
router.post('/verify-code', verifyCode);

// Start the forgot password flow.
router.post("/forgot-password", forgotPassword);

// Reset the password using the token from the email.
router.post("/reset-password/:token", resetPassword);

// Start the Google sign in flow.
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// Handle the Google callback and redirect the user back to the frontend.
router.get('/google/callback', passport.authenticate('google', { session: false, failureRedirect: `${process.env.FRONTEND_URL}/auth` }),
  (req, res) => {
    if (!req.user) return res.status(400).send('Google authentication failed');
    const token = generateToken(req.user._id);
    const redirectUrl = `${process.env.FRONTEND_URL}/auth/success?token=${token}`;
    res.redirect(redirectUrl);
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
