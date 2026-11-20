// Testimonial controller for the user side engagement module.
// It exposes handlers for listing featured testimonials for public pages and
// for creating a testimonial with optional photo uploads. Uploaded images are
// pushed to Cloudinary before the record is created.

import * as testimonialService from '../../../services/user_side/engagement/testimonialService.js';
import AppError from '../../../utils/AppError.js';
import { uploadToCloudinary } from '../../../config/cloudinary.js';

// Return the testimonials that are marked as featured for public display.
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

// Create a testimonial for the authenticated user, uploading any attached photos.
export const createTestimonial = async (req, res) => {
  try {
    // Upload every attached image and keep the resulting URL with its alt text.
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
