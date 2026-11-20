// Tour departure controller for the user side catalogue.
// It exposes handlers for listing departures that belong to a package or to a
// tour, and for fetching a single departure populated with its package and tour
// details. The controller delegates to the tour departure service.

import * as tourDepartureService from '../../../services/user_side/catalog/tourDepartureService.js';
import AppError from '../../../utils/AppError.js';

// Return all departures that belong to the package in the route parameters.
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

// Return all departures that belong to the tour in the route parameters.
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

// Return a single departure populated with its package and tour details.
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
