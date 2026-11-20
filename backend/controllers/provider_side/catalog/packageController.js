// Provider side package controller. Exposes create, read, update and delete
// handlers for the travel packages owned by the authenticated provider.
// Create and update also return the departure documents handled by the service.

import * as packageService from '../../../services/provider_side/catalog/packageService.js';
import AppError from '../../../utils/AppError.js';

// List every package that belongs to the provider.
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

// Return one provider package found by its identifier.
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

// Create a package together with its departures and return both.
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

// Update a package and upsert its departures then return both.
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

// Remove a package that belongs to the provider.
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
