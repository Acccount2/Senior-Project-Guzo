// Authentication controller for the user side.
// It exposes handlers for profile reading and updating, favorite management for
// destinations and tours, password and account recovery flows, registration
// with email verification, login, token creation and avatar upload. Business
// logic lives in the auth service and errors are mapped to HTTP responses.

import * as authService from '../../../services/user_side/users/authService.js';
import AppError from '../../../utils/AppError.js';

// Return the profile of the authenticated user.
export const getProfile = async (req, res) => {
  try {
    const data = await authService.getProfile(req.user.id);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message
    });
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
    res.status(500).json({
      success: false,
      message: 'Internal Server Error',
      error: error.message
    });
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
    res.status(500).json({
      success: false,
      message: 'Internal Server Error',
      error: error.message
    });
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
    res.status(400).json({
      success: false,
      message: 'Error updating profile',
      error: error.message
    });
  }
};

// Change the password of the authenticated user.
export const changePassword = async (req, res) => {
  try {
    await authService.changePassword(req.user.id, req.body);

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error changing password',
      error: error.message
    });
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
    res.status(400).json({
      success: false,
      message: 'Error removing from favorites',
      error: error.message
    });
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
    res.status(400).json({
      success: false,
      message: 'Error removing tour from favorites',
      error: error.message
    });
  }
};

// Create a signed token for the given user identifier.
export const generateToken = (id) => authService.generateToken(id);

// Register a user temporarily and send a verification code before the account is created.
export const registerTemp = async (req, res) => {
  try {
    const { tempUserId } = await authService.registerTemp(req.body);

    res.status(201).json({
      success: true,
      message: 'Verification code sent',
      tempUserId
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }
    res.status(400).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
};

// Verify the emailed code and create the user account.
export const verifyCode = async (req, res) => {
  try {
    const data = await authService.verifyCode(req.body);

    res.status(201).json({ success: true, message: 'User verified and created', data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }
    res.status(500).json({ message: error.message });
  }
};

// Authenticate a user and return the session details.
export const login = async (req, res) => {
  try {
    const data = await authService.login(req.body);

    res.json({
      success: true,
      message: 'Login successful',
      data
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
};

// Start the password recovery flow by sending a reset email.
export const forgotPassword = async (req, res) => {
  try {
    await authService.forgotPassword(req.body);

    res.json({ msg: 'Password reset email sent' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }
    res.status(500).json({ msg: 'Server error' });
  }
};

// Complete the password recovery flow using the token from the email link.
export const resetPassword = async (req, res) => {
  try {
    await authService.resetPassword(req.params.token, req.body.password);

    res.json({ msg: 'Password updated successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }
    res.status(500).json({ msg: 'Server error' });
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
    res.status(500).json({ success: false, message: 'Error uploading avatar', error: error.message });
  }
};
