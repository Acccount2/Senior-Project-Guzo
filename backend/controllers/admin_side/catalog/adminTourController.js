// Tour controller for the admin side. It handles listing, reading, creating,
// updating, featuring, exporting and deleting tours and it passes the uploaded
// images to the tour service.

import * as adminTourService from '../../../services/admin_side/catalog/adminTourService.js';
import AppError from '../../../utils/AppError.js';

// Return all tours that match the query filters for the admin view.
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

// Return only the tours that are marked as featured.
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

// Return a single tour using the id from the request parameters.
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

// Create a tour and attach the uploaded images, marking the first one as primary.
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

// Apply a partial update to a tour and include any newly uploaded images.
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

// Flip the featured flag on a tour and report the new state.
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

// Save the display order of the featured tours supplied in the request body.
export const updateFeaturedOrder = async (req, res) => {
  try {
    const { tours } = req.body; // Array of objects that each hold an id and a featuredOrder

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

// Remove a tour identified by the id in the request parameters.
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

// Export tours from the current filters either as JSON or as a downloadable CSV file.
export const exportAdminTours = async (req, res) => {
  try {
    const { format, tours, csv } = await adminTourService.exportAdminTours(req.query);

    if (format === "json") {
      return res.json({ success: true, data: tours });
    }

    // Send the generated CSV file to the client as a download.
    res.header("Content-Type", "text/csv");
    res.attachment("tours.csv");
    return res.send(csv);
  } catch (err) {
    console.error("exportAdminTours err:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
