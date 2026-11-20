// Route module for admin tour provider management.
// Mounted under /api/admin and serves the tour provider endpoints.
// Public read routes plus guarded create, update and delete routes.

import express from "express";
import mongoose from "mongoose";
import TourProvider from "../../../models/catalog/TourProvider.js";
import User from "../../../models/users/UserModel.js";
import { authenticate, authorize } from "../../../middleware/auth.js";

const router = express.Router();

// List all active providers with optional search, status and sort filters
router.get("/", async (req, res) => {
  try {
    const { search, country, specialty, isVerified, status, sort } = req.query;
    const filter = { isActive: true };

    // Status filter. The value all keeps both verified and pending providers
    if (status === 'verified') filter.isVerified = true;
    else if (status === 'pending') filter.isVerified = false;
    else if (isVerified !== undefined) filter.isVerified = isVerified === 'true';

    if (search) filter.companyName = { $regex: search, $options: "i" };
    if (country) filter['businessAddress.country'] = { $regex: country, $options: "i" };
    if (specialty) filter.specialties = { $in: [new RegExp(specialty, 'i')] };

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      rating: { rating: -1 },
      name: { companyName: 1 },
      name_desc: { companyName: -1 }
    };

    const providers = await TourProvider.find(filter)
      .select('-businessRegistrationNumber')
      .sort(sortMap[sort] || { createdAt: -1 });

    res.json({ success: true, data: providers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Aggregate the provider totals, the verified count and the average rating
router.get('/stats', async (req, res) => {
  try {
    const totalProviders = await TourProvider.countDocuments();
    const verifiedProviders = await TourProvider.countDocuments({ isVerified: true });
    const ratings = await TourProvider.aggregate([
      { $match: { rating: { $exists: true } } },
      { $group: { _id: null, avgRating: { $avg: "$rating" } } }
    ]);

    res.json({
      success: true,
      data: {
        totalProviders,
        verifiedProviders,
        avgRating: ratings[0]?.avgRating || 0
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Export every provider record without any filter
router.get('/export', async (req, res) => {
  try {
    const providers = await TourProvider.find();
    res.json({ success: true, data: providers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Mark a single provider as verified
router.patch('/:id/verify', async (req, res) => {
  const { id } = req.params;

  // Reject identifiers that are not valid Mongo ids
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ success: false, message: 'Invalid provider ID' });
  }

  try {
    const provider = await TourProvider.findById(id);
    if (!provider) {
      return res.status(404).json({ success: false, message: 'Provider not found' });
    }

    if (provider.isVerified) {
      return res.status(400).json({ success: false, message: 'Provider is already verified' });
    }

    provider.isVerified = true;
    await provider.save();

    res.json({ success: true, message: 'Provider verified successfully', data: provider });
  } catch (error) {
    console.error('Error verifying provider:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Read a single provider by its identifier
router.get("/:id", async (req, res) => {
  try {
    const provider = await TourProvider.findById(req.params.id)
      .select('-businessRegistrationNumber')

    if (!provider) {
      return res.status(404).json({ success: false, message: "Tour provider not found" });
    }

    res.json({ success: true, data: provider });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create a tour provider and its linked login account, requires an admin
router.post("/create", authenticate, authorize("admin"), async (req, res) => {
  let createdUser = null;
  try {
    const { password, ...providerData } = req.body;

    const { firstName, lastName, email, phone } = providerData?.contactPerson || {};

    if (!firstName || !lastName || !email) {
      return res.status(400).json({
        success: false,
        message: "Contact person first name, last name, and email are required",
      });
    }

    // Reject a registration number that already exists
    const existingProvider = await TourProvider.findOne({
      businessRegistrationNumber: providerData.businessRegistrationNumber,
    });

    if (existingProvider) {
      return res.status(400).json({
        success: false,
        message: "A provider with this registration number already exists",
      });
    }

    // Resolve the login account that will own this provider profile
    let user = await User.findOne({ email: email.toLowerCase() });

    if (user) {
      // Never silently promote an existing account that is not a provider
      if (user.role !== "provider") {
        return res.status(400).json({
          success: false,
          message: "This email already belongs to a non-provider account",
        });
      }

      const alreadyLinked = await TourProvider.findOne({ user: user._id });
      if (alreadyLinked) {
        return res.status(400).json({
          success: false,
          message: "This account is already linked to a tour provider",
        });
      }
    } else {
      user = await User.create({
        firstName,
        lastName,
        email,
        phone,
        password: password,
        role: "provider",
        isActive: true,
        emailVerified: true,
      });
      createdUser = user;
    }

    const provider = new TourProvider({
      ...providerData,
      user: user._id,
    });

    await provider.save();

    res.status(201).json({
      success: true,
      message: "Tour provider created successfully",
      data: provider,
    });
  } catch (error) {
    // Roll back the freshly created login if the provider could not be saved
    if (createdUser) {
      await User.findByIdAndDelete(createdUser._id).catch(() => {});
    }
    console.error("Error creating provider:", error);
    res.status(400).json({ success: false, message: error.message });
  }
});

// Update a provider, allowed for its owner or an admin
router.put("/:id", authenticate, async (req, res) => {
  try {
    const provider = await TourProvider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({ success: false, message: "Tour provider not found" });
    }

    // Reject the request unless the caller owns the provider or is an admin
    if (provider.user && provider.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    // Only these fields may be written by this route
    const allowedFields = [
      "companyName",
      "businessRegistrationNumber",
      "contactPerson",
      "businessAddress",
      "website",
      "yearsInBusiness",
      "specialties",
      "certifications",
      "description",
      "logo",
      "isVerified",
      "isActive",
      "rating",
      "reviewCount"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        provider[field] = req.body[field];
      }
    });

    await provider.save();

    // Return the fresh provider record without the registration number
    const updatedProvider = await TourProvider.findById(provider._id)
      .select('-businessRegistrationNumber');

    res.json({ success: true, data: updatedProvider });
  } catch (error) {
    console.error("Error updating provider:", error);
    res.status(400).json({ success: false, message: error.message });
  }
});

// Delete a provider together with its linked user account, requires an admin
router.delete("/:id", authenticate, authorize('admin'), async (req, res) => {
  try {
    const provider = await TourProvider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({ success: false, message: "Tour provider not found" });
    }

    // Also remove the associated user account
    await User.findByIdAndDelete(provider.user);
    await TourProvider.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: "Tour provider deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
