// Destination controller for the user side catalogue.
// It exposes handlers for listing destinations with filters and pagination,
// listing featured destinations for public pages and fetching a single
// destination by its identifier. All work is delegated to the destination
// service.

import * as destinationService from '../../../services/user_side/catalog/destinationService.js';
import AppError from '../../../utils/AppError.js';

// Return a filtered and paginated list of destinations.
export const getDestinations = async (req, res) => {
  try {
    const { destinations, pagination } = await destinationService.getDestinations(req.query);

    res.json({
      success: true,
      data: destinations,
      pagination
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching destinations',
      error: error.message
    });
  }
};

// Return the destinations that are marked as featured for public display.
export const getFeaturedDestinations = async (req, res) => {
  try {
    const data = await destinationService.getFeaturedDestinations(req.query);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching featured destinations',
      error: error.message
    });
  }
};

// Return a single destination that matches the identifier in the route parameters.
export const getDestinationById = async (req, res) => {
  try {
    const data = await destinationService.getDestinationById(req.params.id);

    res.json({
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
    res.status(500).json({
      success: false,
      message: 'Error fetching destination',
      error: error.message
    });
  }
};
