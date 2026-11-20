// Tour controller for the user side catalogue.
// It exposes handlers for listing tours with optional filters and for fetching
// a single tour by its identifier. All data access is delegated to the tour
// service and results are returned as JSON envelopes.

import * as tourService from '../../../services/user_side/catalog/tourService.js';
import AppError from '../../../utils/AppError.js';

// Return the list of tours, optionally filtered by the provided query parameters.
export const getTours = async (req, res) => {
  try {
    const data = await tourService.getTours(req.query);

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching tours", error: error.message });
  }
};

// Return a single tour that matches the identifier in the route parameters.
export const getTourById = async (req, res) => {
  try {
    const data = await tourService.getTourById(req.params.id);

    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: "Error fetching tour", error: error.message });
  }
};
