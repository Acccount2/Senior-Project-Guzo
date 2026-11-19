import express from 'express';

import { generateToken, registerTemp, verifyCode, login, forgotPassword, resetPassword, uploadPhoto, getProfile, updateProfile, changePassword, addToFavorites, removeFromFavorites, addTourToFavorites, removeTourFromFavorites } from '../../../controllers/user_side/users/authController.js';
import { authenticate } from '../../../middleware/auth.js';
import { body } from 'express-validator';
import User from '../../../models/users/UserModel.js';
import validate from '../../../utils/validate.js';
import upload from '../../../config/uploadCloudinary.js';
import passport from 'passport';

const router = express.Router();

// Public routes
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

router.post('/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isString().notEmpty(),
  ],
  validate,
  login
);
router.post('/verify-code', verifyCode);

router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/google/callback', passport.authenticate('google', { session: false, failureRedirect: `${process.env.FRONTEND_URL}/auth` }),
  (req, res) => {
    // req.user is set by passport strategy
    if (!req.user) return res.status(400).send('Google authentication failed');
    const token = generateToken(req.user._id);
    // Redirect to frontend (auth success page) with token in query
    const redirectUrl = `${process.env.FRONTEND_URL}/auth/success?token=${token}`;
    res.redirect(redirectUrl);
  }
);

// Protected routes
router.use(authenticate); // All routes below require authentication

router.get('/profile', getProfile);
router.put("/profile/avatar", upload.single("avatar"), uploadPhoto);
router.put('/profile', updateProfile);
router.put('/change-password',
  [
    body('currentPassword').isString().notEmpty(),
    body('newPassword').isLength({ min: 8 }),
  ],
  validate,
  changePassword
);
router.post('/favorites', addToFavorites);
router.delete('/favorites/:destinationId', removeFromFavorites);
router.post('/favorites/tours', addTourToFavorites);
router.delete('/favorites/tours/:tourId', removeTourFromFavorites);


export default router;
