// Package controller for the admin side. It exposes handlers to list, read,
// create, update and delete tour packages and it returns any departures that are
// created or updated along the way.

import * as packageService from '../../../services/admin_side/catalog/packageService.js';
import AppError from '../../../utils/AppError.js';

// Return all packages that match the query filters.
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

// Return all packages that belong to a single provider.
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

// Return a single package using the id from the request parameters.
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

// Create a new package and return the package along with the generated departures.
export const createPackage = async (req, res) => {
  try {
    const { newPackage, createdDepartures } = await packageService.createPackage(req.body);

    res.status(201).json({ success: true, data: newPackage, departures: createdDepartures });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Update a package and return it with the departures that were inserted or updated.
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

// Remove a package identified by the id in the request parameters.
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
