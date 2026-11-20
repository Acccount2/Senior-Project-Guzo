// Location controller for the user side catalogue.
// It exposes handlers for listing all locations and for fetching a single
// location together with its weather and points of interest. The heavy work is
// delegated to the location service.

import * as locationService from '../../../services/user_side/catalog/locationService.js';
import AppError from '../../../utils/AppError.js';

// Return every location, optionally shaped by the provided query parameters.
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

// Return a single location enriched with its weather and points of interest.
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
