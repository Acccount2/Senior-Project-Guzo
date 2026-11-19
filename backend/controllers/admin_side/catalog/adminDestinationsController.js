import * as adminDestinationsService from '../../../services/admin_side/catalog/adminDestinationsService.js';
import AppError from '../../../utils/AppError.js';

// Get all destinations (admin sees all, including inactive)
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

// Get featured destinations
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

// Get single destination by ID (admin)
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

// Create a new destination (admin/provider)
export const createAdminDestination = async (req, res) => {
  try {
    const images = req.files ? req.files.map(file => ({ url: file.path, alt: file.originalname, isPrimary: false })) : [];
    if (images.length > 0) {
      images[0].isPrimary = true; // Set the first uploaded image as primary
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

// Update a destination (admin/provider)
export const updateAdminDestination = async (req, res) => {
  try {
    // Handle new image uploads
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

// Toggle featured status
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

// Update featured order
export const updateFeaturedOrder = async (req, res) => {
  try {
    const { destinations } = req.body; // Array of { id, featuredOrder }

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

// Delete a destination (admin/provider)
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

// In your destinations routes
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
