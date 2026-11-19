import * as testimonialService from '../../../services/admin_side/engagement/testimonialService.js';
import AppError from '../../../utils/AppError.js';

// @desc    Get all testimonials (for admin)
// @route   GET /api/testimonials
// @access  Private (Admin)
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

// @desc    Get count of pending testimonials
// @route   GET /api/testimonials/pending-count
// @access  Private (Admin)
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

// @desc    Update testimonial status (approve/reject)
// @route   PATCH /api/testimonials/:id/status
// @access  Private (Admin)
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

// @desc    Toggle featured status
// @route   PATCH /api/testimonials/:id/feature
// @access  Private (Admin)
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

// @desc    Delete a testimonial
// @route   DELETE /api/testimonials/:id
// @access  Private (Admin)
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
