// Category controller for the admin side. It exposes handlers to create, update
// and delete tour categories through the category service.

import * as categoryService from '../../../services/admin_side/catalog/categoryService.js';
import AppError from '../../../utils/AppError.js';

// Create a new category from the request body.
export const createCategory = async (req, res) => {
  try {
    const data = await categoryService.createCategory(req.body);

    res.status(201).json({
      success: true,
      data,
      message: 'Category created successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error creating category',
      error: error.message
    });
  }
};

// Update an existing category using the id from the request parameters.
export const updateCategory = async (req, res) => {
  try {
    const data = await categoryService.updateCategory(req.params.id, req.body);

    res.json({
      success: true,
      data,
      message: 'Category updated successfully'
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
      message: 'Error updating category',
      error: error.message
    });
  }
};

// Remove a category identified by the id in the request parameters.
export const deleteCategory = async (req, res) => {
  try {
    await categoryService.deleteCategory(req.params.id);

    res.json({
      success: true,
      message: 'Category deleted successfully'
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
      message: 'Error deleting category',
      error: error.message
    });
  }
};
