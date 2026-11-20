// Provider side destination controller. Provides create, read, update and
// delete handlers for destinations owned by the authenticated provider.
// Uploaded files are turned into image entries before reaching the service.

import * as destinationService from '../../../services/provider_side/catalog/destinationService.js';
import AppError from '../../../utils/AppError.js';

// List the provider destinations along with pagination metadata.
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

// Return one provider destination found by its identifier.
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

// Create a destination and attach the uploaded images.
export const createOwnDestination = async (req, res) => {
  try {
    // Build an image entry for each uploaded file.
    const images = req.files ? req.files.map(file => ({ url: file.path, alt: file.originalname, isPrimary: false })) : [];
    // Mark the first uploaded image as the primary one.
    if (images.length > 0) {
      images[0].isPrimary = true;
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

// Update a destination and pass along any newly uploaded images.
export const updateOwnDestination = async (req, res) => {
  try {
    // Turn each uploaded file into an image entry for the service.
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

// Remove a destination that belongs to the provider.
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
