import Testimonial from '../models/Testimonial.js';
import User from '../models/UserModel.js';
import { uploadToCloudinary } from '../config/cloudinary.js';

// @desc    Create a new testimonial
// @route   POST /api/testimonials
// @access  Private (User)
export const createTestimonial = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { fullExperience, ...restOfBody } = req.body;

    const photoUploads = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer, 'testimonials');
        photoUploads.push({ url: result.secure_url, alt: req.body.title });
      }
    }

    const testimonialData = {
      ...restOfBody,
      user: req.user.id,
      fullExperience: {
        ...fullExperience,
        highlights: fullExperience.highlights ? fullExperience.highlights.split(',').map(h => h.trim()) : [],
        photos: photoUploads,
      },
      name: `${user.firstName} ${user.lastName}`,
      avatar: user.photo,
      status: 'pending',
      isFeatured: false,
    };

    const testimonial = new Testimonial(testimonialData);
    await testimonial.save();

    res.status(201).json({ success: true, data: testimonial });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to create testimonial', error: error.message });
  }
};

// @desc    Get all testimonials (for admin)
// @route   GET /api/testimonials
// @access  Private (Admin)
export const getTestimonials = async (req, res) => {
  try {
    const testimonials = await Testimonial.find().populate('user', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, data: testimonials });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch testimonials', error: error.message });
  }
};

// @desc    Get featured testimonials (for public)
// @route   GET /api/testimonials/featured
// @access  Public
export const getFeaturedTestimonials = async (req, res) => {
  try {
    const testimonials = await Testimonial.find({ status: 'approved', isFeatured: true }).sort({ createdAt: -1 }).limit(5);
    res.json({ success: true, data: testimonials });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch featured testimonials', error: error.message });
  }
};

// @desc    Update testimonial status (approve/reject)
// @route   PATCH /api/testimonials/:id/status
// @access  Private (Admin)
export const updateTestimonialStatus = async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) {
      return res.status(404).json({ success: false, message: 'Testimonial not found' });
    }

    testimonial.status = status;
    if (adminNotes) {
      testimonial.adminNotes = adminNotes;
    }
    // If rejecting, ensure it's not featured
    if (status === 'rejected' || status === 'pending') {
      testimonial.isFeatured = false;
    }

    await testimonial.save();
    res.json({ success: true, data: testimonial });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update testimonial status', error: error.message });
  }
};

// @desc    Toggle featured status
// @route   PATCH /api/testimonials/:id/feature
// @access  Private (Admin)
export const toggleFeatureTestimonial = async (req, res) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) {
      return res.status(404).json({ success: false, message: 'Testimonial not found' });
    }

    // Can only feature approved testimonials
    if (testimonial.status !== 'approved') {
      return res.status(400).json({ success: false, message: 'Only approved testimonials can be featured.' });
    }

    testimonial.isFeatured = !testimonial.isFeatured;
    await testimonial.save();
    res.json({ success: true, data: testimonial });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to toggle feature status', error: error.message });
  }
};

// @desc    Delete a testimonial
// @route   DELETE /api/testimonials/:id
// @access  Private (Admin)
export const deleteTestimonial = async (req, res) => {
  try {
    const testimonial = await Testimonial.findByIdAndDelete(req.params.id);
    if (!testimonial) {
      return res.status(404).json({ success: false, message: 'Testimonial not found' });
    }
    res.json({ success: true, message: 'Testimonial deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete testimonial', error: error.message });
  }
};

// @desc    Get count of pending testimonials
// @route   GET /api/testimonials/pending-count
// @access  Private (Admin)
export const getPendingTestimonialsCount = async (req, res) => {
  try {
    const count = await Testimonial.countDocuments({ status: 'pending' });
    res.json({ success: true, data: { count } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get pending count', error: error.message });
  }
};