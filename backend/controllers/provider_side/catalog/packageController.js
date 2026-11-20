// controllers/provider_side/catalog/packageController.js
import * as packageService from '../../../services/provider_side/catalog/packageService.js';
import AppError from '../../../utils/AppError.js';

// @desc    Get all own packages
export const getOwnPackages = async (req, res) => {
  try {
    const data = await packageService.getOwnPackages(req.provider._id, req.query);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get a single own package by ID
export const getOwnPackageById = async (req, res) => {
  try {
    const data = await packageService.getOwnPackageById(req.params.id, req.provider._id);

    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a new package
export const createOwnPackage = async (req, res) => {
  try {
    const { newPackage, createdDepartures } = await packageService.createOwnPackage(req.provider._id, req.body);

    res.status(201).json({ success: true, data: newPackage, departures: createdDepartures });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update an own package
export const updateOwnPackage = async (req, res) => {
  try {
    const { updatedPackage, upsertedDepartures } = await packageService.updateOwnPackage(req.params.id, req.provider._id, req.body);

    res.json({ success: true, data: updatedPackage, departures: upsertedDepartures });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete an own package
export const deleteOwnPackage = async (req, res) => {
  try {
    await packageService.deleteOwnPackage(req.params.id, req.provider._id);

    res.json({ success: true, message: 'Package deleted successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};
