// Destination controller for the admin side. It provides handlers for reading,
// creating, updating, featuring and deleting destinations, and it forwards the
// image data uploaded with the request to the destination service.

import * as adminDestinationsService from '../../../services/admin_side/catalog/adminDestinationsService.js';
import AppError from '../../../utils/AppError.js';

// List all destinations with pagination. Administrators also see inactive entries.
export const getAdminDestinations = async (req, res) => {
  try {
    const { destinations, pagination } = await adminDestinationsService.getAdminDestinations(req.query);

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

// Return only the destinations that are marked as featured.
export const getFeaturedDestinations = async (req, res) => {
  try {
    const data = await adminDestinationsService.getFeaturedDestinations(req.query);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error fetching featured destinations', error: error.message });
  }
};

// Return a single destination for the admin view using the id in the request.
export const getAdminDestinationById = async (req, res) => {
  try {
    const data = await adminDestinationsService.getAdminDestinationById(req.params.id);

    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error fetching destination', error: error.message });
  }
};

// Create a destination and attach the uploaded images, marking the first one as primary.
export const createAdminDestination = async (req, res) => {
  try {
    const images = req.files ? req.files.map(file => ({ url: file.path, alt: file.originalname, isPrimary: false })) : [];
    if (images.length > 0) {
      images[0].isPrimary = true; // Mark the first uploaded image as the primary one
    }

    const data = await adminDestinationsService.createAdminDestination(req.body, images);

    res.status(201).json({ success: true, data, message: 'Destination created successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: 'Error creating destination', error: error.message });
  }
};

// Update an existing destination and pass along any newly uploaded images.
export const updateAdminDestination = async (req, res) => {
  try {
    // Collect the newly uploaded images from the request.
    const newImages = req.files ? req.files.map(file => ({ url: file.path, alt: file.originalname })) : [];

    const data = await adminDestinationsService.updateAdminDestination(req.params.id, req.body, newImages);

    res.json({ success: true, data, message: 'Destination updated successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: 'Error updating destination', error: error.message });
  }
};

// Flip the featured flag on a destination and report the new state.
export const toggleFeaturedDestination = async (req, res) => {
  try {
    const { destination, isFeatured } = await adminDestinationsService.toggleFeaturedDestination(req.params.id);

    res.json({
      success: true,
      data: destination,
      message: `Destination ${isFeatured ? 'featured' : 'unfeatured'} successfully`
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error toggling featured status', error: error.message });
  }
};

// Save the display order of the featured destinations supplied in the request body.
export const updateFeaturedOrder = async (req, res) => {
  try {
    const { destinations } = req.body; // Array of objects that each hold an id and a featuredOrder

    await adminDestinationsService.updateFeaturedOrder(destinations);

    res.json({
      success: true,
      message: 'Featured order updated successfully'
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error updating featured order', error: error.message });
  }
};

// Remove a destination identified by the id in the request parameters.
export const deleteAdminDestination = async (req, res) => {
  try {
    await adminDestinationsService.deleteAdminDestination(req.params.id);

    res.json({ success: true, message: 'Destination deleted successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error deleting destination', error: error.message });
  }
};

// Search destinations by name using the query string sent with the request.
export const searchDestinationByName = async (req, res) => {
  try {
    const data = await adminDestinationsService.searchDestinationByName(req.query);
    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};
