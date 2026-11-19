// routes/tourProviders.js
import express from "express";
import mongoose from "mongoose";
import TourProvider from "../../../models/catalog/TourProvider.js";
import User from "../../../models/users/UserModel.js";
import { authenticate, authorize } from "../../../middleware/auth.js";

const router = express.Router();

// GET /api/tour-providers - Get all providers
router.get("/", async (req, res) => {
  try {
    const { search, country, specialty, isVerified } = req.query;
    const filter = { isActive: true };

    if (isVerified !== undefined) filter.isVerified = isVerified === 'true';
    if (search) filter.companyName = { $regex: search, $options: "i" };
    if (country) filter['businessAddress.country'] = { $regex: country, $options: "i" };
    if (specialty) filter.specialties = { $in: [new RegExp(specialty, 'i')] };

    const providers = await TourProvider.find(filter)
      .select('-businessRegistrationNumber')
    //   .populate('user', 'name email')
    //   .populate('createdBy', 'name email');
    
    res.json({ success: true, data: providers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 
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

router.get('/export', async (req, res) => {
  try {
    const providers = await TourProvider.find();
    res.json({ success: true, data: providers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


router.patch('/:id/verify', async (req, res) => {
  const { id } = req.params;

  // Validate ObjectId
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


// GET /api/tour-providers/:id - Get specific provider
router.get("/:id", async (req, res) => {
  try {
    const provider = await TourProvider.findById(req.params.id)
      .select('-businessRegistrationNumber')
    //   .populate('user', 'name email')
    //   .populate('createdBy', 'name email');
    
    if (!provider) {
      return res.status(404).json({ success: false, message: "Tour provider not found" });
    }
    
    res.json({ success: true, data: provider });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/tour-providers - Create new tour provider (Admin only)
router.post("/create", authenticate, authorize("admin"), async (req, res) => {
  try {
    const providerData = req.body;

    // Check for duplicates
    const existingProvider = await TourProvider.findOne({
      businessRegistrationNumber: providerData.businessRegistrationNumber,
    });

    if (existingProvider) {
      return res.status(400).json({
        success: false,
        message: "A provider with this registration number already exists",
      });
    }

    // Create provider directly (no User creation)
    const provider = new TourProvider({
      ...providerData,
      // If you want to track the admin who created it:
      // createdBy: req.user.id
    });

    await provider.save();

    res.status(201).json({
      success: true,
      message: "Tour provider created successfully",
      data: provider,
    });
  } catch (error) {
    console.error("Error creating provider:", error);
    res.status(400).json({ success: false, message: error.message });
  }
});

// PUT /api/tour-providers/:id - Update provider
router.put("/:id", authenticate, async (req, res) => {
  try {
    const provider = await TourProvider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({ success: false, message: "Tour provider not found" });
    }

    // Check if user owns this provider or is admin
    if (provider.user && provider.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    // Only update allowed fields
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

    // Return fresh provider with all expected fields
    const updatedProvider = await TourProvider.findById(provider._id)
      .select('-businessRegistrationNumber');

    res.json({ success: true, data: updatedProvider });
  } catch (error) {
    console.error("Error updating provider:", error);
    res.status(400).json({ success: false, message: error.message });
  }
});


// DELETE /api/tour-providers/:id - Delete provider
router.delete("/:id", authenticate, authorize('admin'), async (req, res) => {
  try {
    const provider = await TourProvider.findById(req.params.id);
    
    if (!provider) {
      return res.status(404).json({ success: false, message: "Tour provider not found" });
    }

    // Also delete the associated user account
    await User.findByIdAndDelete(provider.user);
    await TourProvider.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: "Tour provider deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
