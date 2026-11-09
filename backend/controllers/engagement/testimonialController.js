import * as testimonialService from '../../services/engagement/testimonialService.js';
import AppError from '../../utils/AppError.js';
import { uploadToCloudinary } from '../../config/cloudinary.js';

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

// @desc    Get featured testimonials (for public)
// @route   GET /api/testimonials/featured
// @access  Public
export const getFeaturedTestimonials = async (req, res) => {
  try {
    const data = await testimonialService.getFeaturedTestimonials();
    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Failed to fetch featured testimonials', error: error.message });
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

// @desc    Create a new testimonial
// @route   POST /api/testimonials
// @access  Private (User)
export const createTestimonial = async (req, res) => {
  try {
    const photoUploads = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer, 'testimonials');
        photoUploads.push({ url: result.secure_url, alt: req.body.title });
      }
    }

    const data = await testimonialService.createTestimonial({
      body: req.body,
      userId: req.user.id,
      photos: photoUploads,
    });

    res.status(201).json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: 'Failed to create testimonial', error: error.message });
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
