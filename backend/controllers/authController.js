import User from '../models/UserModel.js';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import TempUser from '../models/tempUser.js';
import sendEmail, { sendVerificationEmail } from "../utils/emailService.js";
import bcrypt from 'bcryptjs';
import Booking from '../models/Booking.js'; // Import Booking model

// Generate JWT token
export const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d'
  });
};

// Temporary Registration before verification of email
export const registerTemp = async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone, nationality } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    const existingTemp = await TempUser.findOne({ email });
    console.log("Password received from client:", password);

    if (existingUser || existingTemp) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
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

    // // Create user
    // const user = await User.create({
    //   firstName,
    //   lastName,
    //   email,
    //   password,
    //   phone,
    //   nationality
    // });

    // // Generate token
    // const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Verification code sent',
      tempUserId: tempUser._id 
    });
  } catch (error) {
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
    const { tempUserId, code } = req.body;

    const tempUser = await TempUser.findById(tempUserId);
    if (!tempUser) return res.status(404).json({ message: "Temp user not found" });
    if (tempUser.expiresAt < new Date()) return res.status(400).json({ message: "Verification code expired" });
    if (tempUser.verificationCode !== code) return res.status(400).json({ message: "Wrong verification code" });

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
    res.status(201).json({ success: true, message: "User verified and created", data: { user, token } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Login user
// In your backend authController.js - update the login function
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('=== LOGIN ATTEMPT DETAILED ===');
    console.log('Email:', email);
    console.log('Password received:', password);

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Find user and include password
    const user = await User.findOne({ email }).select('+password');
    
    console.log('User found:', user ? 'Yes' : 'No');
    
    if (!user) {
      console.log('User not found');
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    if (!user.isActive) {
      console.log('User account is inactive');
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    console.log('User details:', {
      id: user._id,
      email: user.email,
      isActive: user.isActive,
      hasPassword: !!user.password
    });

    // Check password using the model method
    console.log('Comparing passwords...');
    const isPasswordValid = await user.comparePassword(password);
    console.log('Password valid:', isPasswordValid);
    
    if (!isPasswordValid) {
      console.log('Password comparison failed');
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    console.log('Password valid!');

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id);
    console.log('Token generated successfully');

    // Create response data
    const responseData = {
      user: user.toJSON(),
      token,
      redirectTo: user.role === 'admin' ? '/admin/dashboard' : null
    };

    console.log('=== LOGIN SUCCESSFUL ===');
    res.json({
      success: true,
      message: 'Login successful',
      data: responseData
    });

  } catch (error) {
    console.error('=== LOGIN ERROR ===', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
};

// Forgot password
export const forgotPassword = async (req, res) => {
  const { email } = req.body; 

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ msg: "No account with that email" });

    // Generate token
    const token = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 60 * 60 * 1000;
    await user.save();

    // Reset link
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`;

    // Send email
    await sendEmail({
      to: user.email,
      subject: "Password Reset Request",
      html: `
        <h2>Reset Your Password</h2>
        <p>Click the link below to reset your password. This link is valid for 1 hour.</p>
        <a href="${resetUrl}" style="display:inline-block;padding:10px 20px;background:#10b981;color:white;text-decoration:none;border-radius:8px;">Reset Password</a>
        <p>If you didn’t request this, you can ignore this email.</p>`
      ,
    });

    res.json({ msg: "Password reset email sent" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
};

//Reset password
export const resetPassword = async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  try {
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) return res.status(400).json({ msg: "Invalid or expired token" });

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ msg: "Password updated successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
}

//Upload photo
export const uploadPhoto = async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: "No file uploaded" });
      }

      const user = await User.findById(req.user.id);
      user.avatar = req.file.path;
      await user.save();
      
      res.json({ success: true, message: "Avatar updated", data: user });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: "Error uploading avatar", error: error.message });
    }
  }

// Get current user profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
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
      user: req.user.id,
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
      return res.status(401).json({
        success: false,
        message: 'User is not active or not found.'
      });
    }

    res.json({
      success: true,
      data: userObject
    });
  } catch (error) {
    console.error("Error fetching profile:", error);
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message
    });
  }
};

// Update user profile
export const updateProfile = async (req, res) => {
  try {
    const allowedUpdates = [
      'firstName', 'lastName', 'phone', 'dateOfBirth', 
      'nationality', 'bio', 'preferences'
    ];
    
    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user.id,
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

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: user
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
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current and new password'
      });
    }

    const user = await User.findById(req.user.id).select('+password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {

      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error changing password',
      error: error.message
    });
  }
};

// Add destination to favorites
export const addToFavorites = async (req, res) => {
  try {
    const { destinationId } = req.body;
    
    const user = await User.findById(req.user.id);
    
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

    res.json({
      success: true,
      message: 'Destination added to favorites'
    });
  } catch (error) {
    console.error("Error adding to favorites:", error);
    res.status(500).json({
      success: false,
      message: 'Internal Server Error',
      error: error.message
    });
  }
};

// Remove destination from favorites
export const removeFromFavorites = async (req, res) => {
  try {
    const { destinationId } = req.params;
    
    const user = await User.findById(req.user.id);
    user.preferences.favoriteDestinations = user.preferences.favoriteDestinations.filter(
      id => id.toString() !== destinationId
    );
    await user.save();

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

// Add tour to favorites
export const addTourToFavorites = async (req, res) => {
  try {
    const { tourId } = req.body;
    
    const user = await User.findById(req.user.id);
    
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

    res.json({
      success: true,
      message: 'Tour added to favorites'
    });
  } catch (error) {
    console.error("Error adding tour to favorites:", error);
    res.status(500).json({
      success: false,
      message: 'Internal Server Error',
      error: error.message
    });
  }
};

// Remove tour from favorites
export const removeTourFromFavorites = async (req, res) => {
  try {
    const { tourId } = req.params;
    
    const user = await User.findById(req.user.id);
    user.preferences.favoriteTours = (user.preferences.favoriteTours || []).filter(
      id => id.toString() !== tourId.toString()
    );
    await user.save();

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
