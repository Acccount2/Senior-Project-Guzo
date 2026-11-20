// controllers/provider_side/engagement/testimonialController.js
import * as testimonialService from '../../../services/provider_side/engagement/testimonialService.js';
import AppError from '../../../utils/AppError.js';

// @desc    Get all testimonials belonging to the provider
export const getOwnTestimonials = async (req, res) => {
  try {
    const data = await testimonialService.getOwnTestimonials(req.provider._id);
    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Failed to fetch testimonials', error: error.message });
  }
};

// @desc    Update testimonial status (approve/reject)
export const updateOwnTestimonialStatus = async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    const data = await testimonialService.updateOwnTestimonialStatus(req.params.id, req.provider._id, { status, adminNotes });
    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Failed to update testimonial status', error: error.message });
  }
};

// @desc    Toggle featured status
export const toggleOwnTestimonialFeature = async (req, res) => {
  try {
    const data = await testimonialService.toggleOwnTestimonialFeature(req.params.id, req.provider._id);
    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Failed to toggle feature status', error: error.message });
  }
};
