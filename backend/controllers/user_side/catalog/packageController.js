// Package controller for the user side catalogue.
// It exposes a single handler that lists the packages belonging to a given
// tour. The controller delegates the query to the package service and formats
// the response body.

import * as packageService from '../../../services/user_side/catalog/packageService.js';
import AppError from '../../../utils/AppError.js';

// Return all packages that belong to the tour identified in the route parameters.
export const getPackagesByTour = async (req, res) => {
  try {
    const data = await packageService.getPackagesByTour(req.params.tourId, req.query);

    return res.json({
      success: true,
      data
    });
  } catch (err) {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    console.error("getPackagesByTour err:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
