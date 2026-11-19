import * as locationService from '../../../services/user_side/catalog/locationService.js';
import AppError from '../../../utils/AppError.js';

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
