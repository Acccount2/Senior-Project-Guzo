// Provider side location controller. Exposes create, read, update and delete
// handlers for the locations that belong to the authenticated provider.
// Every handler delegates to the location service and shapes the HTTP reply.

import * as locationService from '../../../services/provider_side/catalog/locationService.js';
import AppError from '../../../utils/AppError.js';

// List every location that belongs to the provider.
export const getOwnLocations = async (req, res) => {
  try {
    const data = await locationService.getOwnLocations(req.provider._id, req.query);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error fetching locations', error: error.message });
  }
};

// Return one provider location found by its identifier.
export const getOwnLocationById = async (req, res) => {
  try {
    const data = await locationService.getOwnLocationById(req.params.id, req.provider._id);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error fetching location', error: error.message });
  }
};

// Create a new location for the provider and answer with the saved record.
export const createOwnLocation = async (req, res) => {
  try {
    const data = await locationService.createOwnLocation(req.provider._id, req.body);

    res.status(201).json({
      success: true,
      data,
      message: 'Location created successfully'
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({
      success: false,
      message: 'Error creating location',
      error: error.message
    });
  }
};

// Update an existing location that belongs to the provider.
export const updateOwnLocation = async (req, res) => {
  try {
    const data = await locationService.updateOwnLocation(req.params.id, req.provider._id, req.body);

    res.json({
      success: true,
      data,
      message: 'Location updated successfully'
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({
      success: false,
      message: 'Error updating location',
      error: error.message
    });
  }
};

// Remove a location that belongs to the provider.
export const deleteOwnLocation = async (req, res) => {
  try {
    await locationService.deleteOwnLocation(req.params.id, req.provider._id);

    res.json({
      success: true,
      message: 'Location deleted successfully'
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({
      success: false,
      message: 'Error deleting location',
      error: error.message
    });
  }
};
