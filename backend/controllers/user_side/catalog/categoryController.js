// controllers/destinations/categoryController.js
import * as categoryService from '../../../services/user_side/catalog/categoryService.js';
import AppError from '../../../utils/AppError.js';

// Get all categories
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

// Get single category by ID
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
