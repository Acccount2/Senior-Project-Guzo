// Testimonial controller for the admin side. It exposes handlers to list
// testimonials, count the pending ones and moderate or remove them through the
// testimonial service.

import * as testimonialService from '../../../services/admin_side/engagement/testimonialService.js';
import AppError from '../../../utils/AppError.js';

// Return every testimonial for the admin view.
export const getTestimonials = async (req, res) => {
  try {
    const data = await testimonialService.getTestimonials();
    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Failed to fetch testimonials', error: error.message });
  }
};

// Return the number of testimonials that are still waiting for moderation.
export const getPendingTestimonialsCount = async (req, res) => {
  try {
    const count = await testimonialService.getPendingTestimonialsCount();
    res.json({ success: true, data: { count } });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Failed to get pending count', error: error.message });
  }
};

// Approve or reject a testimonial and store any admin notes sent with the request.
export const updateTestimonialStatus = async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    const data = await testimonialService.updateTestimonialStatus(req.params.id, { status, adminNotes });
    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Failed to update testimonial status', error: error.message });
  }
};

// Flip the featured flag on a testimonial.
export const toggleFeatureTestimonial = async (req, res) => {
  try {
    const data = await testimonialService.toggleFeatureTestimonial(req.params.id);
    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Failed to toggle feature status', error: error.message });
  }
};

// Remove a testimonial identified by the id in the request parameters.
export const deleteTestimonial = async (req, res) => {
  try {
    await testimonialService.deleteTestimonial(req.params.id);
    res.json({ success: true, message: 'Testimonial deleted successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Failed to delete testimonial', error: error.message });
  }
};
