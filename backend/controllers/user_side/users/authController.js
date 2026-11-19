import * as authService from '../../../services/user_side/users/authService.js';
import AppError from '../../../utils/AppError.js';

// Get current user profile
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

// Add destination to favorites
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

// Add tour to favorites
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

// Update user profile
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

// Change password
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

// Remove destination from favorites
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

// Remove tour from favorites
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

// Generate JWT token
export const generateToken = (id) => authService.generateToken(id);

// Temporary Registration before verification of email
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

// Verify code and create user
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

// Login user
// In your backend authController.js - update the login function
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

// Forgot password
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

//Reset password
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

//Upload photo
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
