// controllers/destinations/tourController.js
import * as tourService from '../../../services/user_side/catalog/tourService.js';
import AppError from '../../../utils/AppError.js';

export const getTours = async (req, res) => {
  try {
    const data = await tourService.getTours(req.query);

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching tours", error: error.message });
  }
};

export const getTourById = async (req, res) => {
  try {
    const data = await tourService.getTourById(req.params.id);

    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: "Error fetching tour", error: error.message });
  }
};
