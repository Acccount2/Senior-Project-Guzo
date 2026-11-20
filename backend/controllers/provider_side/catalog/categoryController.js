// Provider side category controller. Exposes create, read, update and delete
// handlers for the categories that belong to the authenticated provider.
// Every handler delegates to the category service and shapes the HTTP reply.

import * as categoryService from '../../../services/provider_side/catalog/categoryService.js';
import AppError from '../../../utils/AppError.js';

// List every category that belongs to the provider.
export const getOwnCategories = async (req, res) => {
  try {
    const data = await categoryService.getOwnCategories(req.provider._id);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error fetching categories', error: error.message });
  }
};

// Return one provider category found by its identifier.
export const getOwnCategoryById = async (req, res) => {
  try {
    const data = await categoryService.getOwnCategoryById(req.params.id, req.provider._id);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error fetching category', error: error.message });
  }
};

// Create a new category for the provider and answer with the saved record.
export const createOwnCategory = async (req, res) => {
  try {
    const data = await categoryService.createOwnCategory(req.provider._id, req.body);

    res.status(201).json({
      success: true,
      data,
      message: 'Category created successfully'
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({
      success: false,
      message: 'Error creating category',
      error: error.message
    });
  }
};

// Update an existing category that belongs to the provider.
export const updateOwnCategory = async (req, res) => {
  try {
    const data = await categoryService.updateOwnCategory(req.params.id, req.provider._id, req.body);

    res.json({
      success: true,
      data,
      message: 'Category updated successfully'
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({
      success: false,
      message: 'Error updating category',
      error: error.message
    });
  }
};

// Remove a category that belongs to the provider.
export const deleteOwnCategory = async (req, res) => {
  try {
    await categoryService.deleteOwnCategory(req.params.id, req.provider._id);

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({
      success: false,
      message: 'Error deleting category',
      error: error.message
    });
  }
};
