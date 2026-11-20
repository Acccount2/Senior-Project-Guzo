// controllers/provider_side/catalog/destinationController.js
import * as destinationService from '../../../services/provider_side/catalog/destinationService.js';
import AppError from '../../../utils/AppError.js';

// Get all own destinations
export const getOwnDestinations = async (req, res) => {
  try {
    const { destinations, pagination } = await destinationService.getOwnDestinations(req.provider._id, req.query);

    res.json({
      success: true,
      data: destinations,
      pagination
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error fetching destinations', error: error.message });
  }
};

// Get own destination by ID
export const getOwnDestinationById = async (req, res) => {
  try {
    const data = await destinationService.getOwnDestinationById(req.params.id, req.provider._id);

    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error fetching destination', error: error.message });
  }
};

// Create a new destination
export const createOwnDestination = async (req, res) => {
  try {
    const images = req.files ? req.files.map(file => ({ url: file.path, alt: file.originalname, isPrimary: false })) : [];
    if (images.length > 0) {
      images[0].isPrimary = true; // Set the first uploaded image as primary
    }

    const data = await destinationService.createOwnDestination(req.provider._id, req.body, images);

    res.status(201).json({ success: true, data, message: 'Destination created successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: 'Error creating destination', error: error.message });
  }
};

// Update a destination
export const updateOwnDestination = async (req, res) => {
  try {
    // Handle new image uploads
    const newImages = req.files ? req.files.map(file => ({ url: file.path, alt: file.originalname })) : [];

    const data = await destinationService.updateOwnDestination(req.params.id, req.provider._id, req.body, newImages);

    res.json({ success: true, data, message: 'Destination updated successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: 'Error updating destination', error: error.message });
  }
};

// Delete a destination
export const deleteOwnDestination = async (req, res) => {
  try {
    await destinationService.deleteOwnDestination(req.params.id, req.provider._id);

    res.json({ success: true, message: 'Destination deleted successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error deleting destination', error: error.message });
  }
};
