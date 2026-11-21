// Cultural heritage controller for the admin side. It exposes handlers to read,
// create, update, delete and flag cultural heritage items through the service.

import * as culturalHeritageAdminService from '../../../services/admin_side/heritage/culturalHeritageAdminService.js';
import AppError from '../../../utils/AppError.js';

// Read a single cultural heritage item by its identifier.
export const getCulturalHeritageById = async (req, res) => {
  try {
    const data = await culturalHeritageAdminService.getCulturalHeritageById(req.params.id);

    res.json(data);
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    res.status(500).json({ message: error.message });
  }
};

// Create a cultural heritage item from the multipart request.
export const createCulturalHeritage = async (req, res) => {
  try {
    const data = await culturalHeritageAdminService.createCulturalHeritage(req.body, req.files);

    res.status(201).json(data);
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    res.status(400).json({ message: error.message });
  }
};

// Update a cultural heritage item identified by the id in the request params.
export const updateCulturalHeritage = async (req, res) => {
  try {
    const data = await culturalHeritageAdminService.updateCulturalHeritage(req.params.id, req.body);

    res.json(data);
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    res.status(400).json({ message: error.message });
  }
};

// Remove a cultural heritage item identified by the id in the request params.
export const deleteCulturalHeritage = async (req, res) => {
  try {
    await culturalHeritageAdminService.deleteCulturalHeritage(req.params.id);

    res.json({ message: 'Cultural heritage item deleted successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    res.status(500).json({ message: error.message });
  }
};

// Flip the published flag of a cultural heritage item.
export const togglePublishCulturalHeritage = async (req, res) => {
  try {
    const isPublished = await culturalHeritageAdminService.togglePublishCulturalHeritage(req.params.id);

    res.json({
      message: `Cultural heritage item ${isPublished ? 'published' : 'unpublished'}`,
      isPublished
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    res.status(500).json({ message: error.message });
  }
};

// Flip the featured flag of a cultural heritage item.
export const toggleFeatureCulturalHeritage = async (req, res) => {
  try {
    const featured = await culturalHeritageAdminService.toggleFeatureCulturalHeritage(req.params.id);

    res.json({
      message: `Cultural heritage item ${featured ? 'featured' : 'unfeatured'}`,
      featured
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    res.status(500).json({ message: error.message });
  }
};
