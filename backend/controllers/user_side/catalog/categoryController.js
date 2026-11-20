// Category controller for the user side catalogue.
// It exposes read only handlers that list every category and fetch a single
// category by its identifier. Both handlers delegate to the category service
// and format the result as a JSON envelope.

import * as categoryService from '../../../services/user_side/catalog/categoryService.js';
import AppError from '../../../utils/AppError.js';

// Return every category available in the catalogue.
export const getCategories = async (req, res) => {
  try {
    const data = await categoryService.getCategories();

    res.json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching categories',
      error: error.message
    });
  }
};

// Return a single category that matches the identifier in the route parameters.
export const getCategoryById = async (req, res) => {
  try {
    const data = await categoryService.getCategoryById(req.params.id);

    res.json({
      success: true,
      data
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
      message: 'Error fetching category',
      error: error.message
    });
  }
};
