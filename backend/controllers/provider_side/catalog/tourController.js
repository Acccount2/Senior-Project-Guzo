// controllers/provider_side/catalog/tourController.js
import * as tourService from '../../../services/provider_side/catalog/tourService.js';
import AppError from '../../../utils/AppError.js';

// GET own tours
export const getOwnTours = async (req, res) => {
  try {
    const data = await tourService.getOwnTours(req.provider._id, req.query);

    return res.json({
      success: true,
      data
    });
  } catch (err) {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET own tour by ID
export const getOwnTourById = async (req, res) => {
  try {
    const data = await tourService.getOwnTourById(req.params.id, req.provider._id);
    return res.json({ success: true, data });
  } catch (err) {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Create tour
export const createOwnTour = async (req, res) => {
  try {
    const images = req.files ? req.files.map(file => ({ url: file.path, alt: file.originalname, isPrimary: false })) : [];
    if (images.length > 0) {
      images[0].isPrimary = true;
    }

    const data = await tourService.createOwnTour(req.provider._id, req.body, images);
    res.status(201).json({ success: true, data });
  } catch (err) {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    res.status(400).json({ success: false, message: err.message });
  }
};

// Update tour
export const updateOwnTour = async (req, res) => {
  try {
    const newImages = req.files ? req.files.map(file => ({ url: file.path, alt: file.originalname })) : [];

    const data = await tourService.updateOwnTour(req.params.id, req.provider._id, req.body, newImages);

    return res.json({ success: true, data });
  } catch (err) {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    return res.status(400).json({ success: false, message: err.message });
  }
};

// Toggle featured status for a tour
export const toggleFeaturedTour = async (req, res) => {
  try {
    const { tour, isFeatured } = await tourService.toggleFeaturedTour(req.params.id, req.provider._id);

    res.json({
      success: true,
      data: tour,
      message: `Tour ${isFeatured ? 'featured' : 'unfeatured'} successfully`
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error toggling featured status', error: error.message });
  }
};

// Delete tour
export const deleteOwnTour = async (req, res) => {
  try {
    await tourService.deleteOwnTour(req.params.id, req.provider._id);
    return res.json({ success: true, message: 'Tour deleted successfully' });
  } catch (err) {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    return res.status(500).json({ success: false, message: err.message });
  }
};
