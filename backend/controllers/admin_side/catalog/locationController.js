// Location controller for the admin side. It exposes handlers to create, update
// and delete locations through the location service.

import * as locationService from '../../../services/admin_side/catalog/locationService.js';
import AppError from '../../../utils/AppError.js';

// Create a new location from the request body.
export const createLocation = async (req, res) => {
  try {
    const data = await locationService.createLocation(req.body);

    res.status(201).json({
      success: true,
      data,
      message: 'Location created successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error creating location',
      error: error.message
    });
  }
};

// Update an existing location using the id from the request parameters.
export const updateLocation = async (req, res) => {
  try {
    const data = await locationService.updateLocation(req.params.id, req.body);

    res.json({
      success: true,
      data,
      message: 'Location updated successfully'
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
      message: 'Error updating location',
      error: error.message
    });
  }
};

// Remove a location identified by the id in the request parameters.
export const deleteLocation = async (req, res) => {
  try {
    await locationService.deleteLocation(req.params.id);

    res.json({
      success: true,
      message: 'Location deleted successfully'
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
      message: 'Error deleting location',
      error: error.message
    });
  }
};
