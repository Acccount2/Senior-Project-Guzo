// controllers/destinations/adminTourController.js
import * as adminTourService from '../../../services/admin_side/catalog/adminTourService.js';
import AppError from '../../../utils/AppError.js';

// GET /api/admin/tours
export const getAdminTours = async (req, res) => {
  try {
    const data = await adminTourService.getAdminTours(req.query);

    return res.json({
      success: true,
      data
    });
  } catch (err) {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    console.error("getAdminTours err:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Get featured tours
export const getFeaturedTours = async (req, res) => {
  try {
    const data = await adminTourService.getFeaturedTours(req.query);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error fetching featured tours', error: error.message });
  }
};

// GET /api/admin/tours/:id
export const getAdminTourById = async (req, res) => {
  try {
    const data = await adminTourService.getAdminTourById(req.params.id);
    return res.json({ success: true, data });
  } catch (err) {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    console.error("getAdminTourById err:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Create tour
export const createTour = async (req, res) => {
  try {
    const images = req.files ? req.files.map(file => ({ url: file.path, alt: file.originalname, isPrimary: false })) : [];
    if (images.length > 0) {
      images[0].isPrimary = true;
    }

    const data = await adminTourService.createTour(req.body, images);
    res.status(201).json({ success: true, data });
  } catch (err) {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    res.status(400).json({ success: false, message: err.message });
  }
};

// PATCH /api/admin/tours/:id (partial update)
export const updateAdminTour = async (req, res) => {
  try {
    const newImages = req.files ? req.files.map(file => ({ url: file.path, alt: file.originalname })) : [];

    const data = await adminTourService.updateAdminTour(req.params.id, req.body, newImages);

    return res.json({ success: true, data });
  } catch (err) {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    console.error("updateAdminTour err:", err);
    return res.status(400).json({ success: false, message: err.message });
  }
};

// Toggle featured status for a tour
export const toggleFeaturedTour = async (req, res) => {
  try {
    const { tour, isFeatured } = await adminTourService.toggleFeaturedTour(req.params.id);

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

// Update featured order for tours
export const updateFeaturedOrder = async (req, res) => {
  try {
    const { tours } = req.body; // Array of { id, featuredOrder }

    await adminTourService.updateFeaturedOrder(tours);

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

// DELETE /api/admin/tours/:id
export const deleteAdminTour = async (req, res) => {
  try {
    await adminTourService.deleteAdminTour(req.params.id);
    return res.json({ success: true, message: "Tour deleted successfully" });
  } catch (err) {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    console.error("deleteAdminTour err:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/tours/export?format=csv (exports all tours based on filters)
export const exportAdminTours = async (req, res) => {
  try {
    const { format, tours, csv } = await adminTourService.exportAdminTours(req.query);

    if (format === "json") {
      return res.json({ success: true, data: tours });
    }

    // CSV export
    res.header("Content-Type", "text/csv");
    res.attachment("tours.csv");
    return res.send(csv);
  } catch (err) {
    console.error("exportAdminTours err:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
