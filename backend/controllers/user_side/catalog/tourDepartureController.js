// controllers/destinations/tourDepartureController.js
import * as tourDepartureService from '../../../services/user_side/catalog/tourDepartureService.js';
import AppError from '../../../utils/AppError.js';

// @desc    Get all departures for a package
// @route   GET /api/departures/package/:packageId
// @access  Public
export const getDeparturesByPackage = async (req, res) => {
  try {
    const data = await tourDepartureService.getDeparturesByPackage(req.params.packageId, req.query);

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

// @desc    Get all departures for a tour
// @route   GET /api/departures/tour/:tourId
// @access  Public
export const getDeparturesByTour = async (req, res) => {
  try {
    const data = await tourDepartureService.getDeparturesByTour(req.params.tourId, req.query);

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

// Get a single TourDeparture by ID, populated with package and tour details
export const getDepartureById = async (req, res) => {
  try {
    const data = await tourDepartureService.getDepartureById(req.params.id);
    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: "Error fetching tour departure." });
  }
};
