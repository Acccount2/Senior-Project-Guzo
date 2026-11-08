// controllers/destinations/destinationController.js
import * as destinationService from '../../services/destinations/destinationService.js';
import AppError from '../../utils/AppError.js';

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

// Create new destination
export const createDestination = async (req, res) => {
  try {
    const data = await destinationService.createDestination(req.body);

    res.status(201).json({
      success: true,
      data,
      message: 'Destination created successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error creating destination',
      error: error.message
    });
  }
};

// Update destination
export const updateDestination = async (req, res) => {
  try {
    const data = await destinationService.updateDestination(req.params.id, req.body);

    res.json({
      success: true,
      data,
      message: 'Destination updated successfully'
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
      message: 'Error updating destination',
      error: error.message
    });
  }
};

// Delete destination
export const deleteDestination = async (req, res) => {
  try {
    await destinationService.deleteDestination(req.params.id);

    res.json({
      success: true,
      message: 'Destination deleted successfully'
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
      message: 'Error deleting destination',
      error: error.message
    });
  }
};
