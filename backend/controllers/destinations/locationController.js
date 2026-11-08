import * as locationService from '../../services/destinations/locationService.js';
import AppError from '../../utils/AppError.js';

// Get all locations
export const getLocations = async (req, res) => {
  try {
    const data = await locationService.getLocations(req.query);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching locations',
      error: error.message
    });
  }
};
// Get location by ID (with weather + POIs)
export const getLocationById = async (req, res) => {
  try {
    const data = await locationService.getLocationById(req.params.id);

    res.status(200).json({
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
    console.error("Error fetching location details:", error.message);
    res.status(500).json({ message: "Error fetching location details" });
  }
};

// Create new location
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

// Update location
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

// Delete location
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
