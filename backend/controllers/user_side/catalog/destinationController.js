// controllers/destinations/destinationController.js
import * as destinationService from '../../../services/user_side/catalog/destinationService.js';
import AppError from '../../../utils/AppError.js';

// Get all destinations with filters, search, and pagination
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

// Get featured destinations (public)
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

// Get single destination by ID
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
