import * as packageService from '../../services/destinations/packageService.js';
import AppError from '../../utils/AppError.js';

// @desc    Get all packages
// @route   GET /api/admin/packages
// @access  Private/Admin
export const getAllPackages = async (req, res) => {
  try {
    const data = await packageService.getAllPackages(req.query);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get a single package by ID
// @route   GET /api/admin/packages/:id
// @access  Private/Admin
export const getPackageById = async (req, res) => {
  try {
    const data = await packageService.getPackageById(req.params.id);

    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a new package
// @route   POST /api/admin/packages
// @access  Private/Admin
export const createPackage = async (req, res) => {
  try {
    const { newPackage, createdDepartures } = await packageService.createPackage(req.body);

    res.status(201).json({ success: true, data: newPackage, departures: createdDepartures });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update a package
// @route   PUT /api/admin/packages/:id
// @access  Private/Admin
export const updatePackage = async (req, res) => {
  try {
    const { updatedPackage, upsertedDepartures } = await packageService.updatePackage(req.params.id, req.body);

    res.json({ success: true, data: updatedPackage, departures: upsertedDepartures });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete a package
// @route   DELETE /api/admin/packages/:id
// @access  Private/Admin
export const deletePackage = async (req, res) => {
  try {
    await packageService.deletePackage(req.params.id);

    res.json({ success: true, message: 'Package deleted successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all packages for a specific provider
// @route   GET /api/admin/packages/by-provider/:providerId
// @access  Private/Admin
export const getPackagesByProvider = async (req, res) => {
  try {
    const data = await packageService.getPackagesByProvider(req.params.providerId, req.query);

    return res.json({
      success: true,
      data
    });
  } catch (err) {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    console.error("getPackagesByProvider err:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get all packages for a specific tour
// @route   GET /api/packages/by-tour/:tourId
// @access  Public
export const getPackagesByTour = async (req, res) => {
  try {
    const data = await packageService.getPackagesByTour(req.params.tourId, req.query);

    return res.json({
      success: true,
      data
    });
  } catch (err) {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    console.error("getPackagesByTour err:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
