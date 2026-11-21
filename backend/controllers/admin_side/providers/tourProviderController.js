// Tour provider controller for the admin side. It exposes handlers to list,
// read, create, update, delete and verify tour providers through the service.

import * as tourProviderService from '../../../services/admin_side/providers/tourProviderService.js';
import AppError from '../../../utils/AppError.js';

// List active providers using the filters from the query string.
export const getProviders = async (req, res) => {
  try {
    const data = await tourProviderService.getProviders(req.query);

    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// Read a single provider by its identifier.
export const getProviderById = async (req, res) => {
  try {
    const data = await tourProviderService.getProviderById(req.params.id);

    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create a provider together with its linked login account.
export const createProvider = async (req, res) => {
  try {
    const data = await tourProviderService.createProvider(req.body);

    res.status(201).json({
      success: true,
      message: 'Tour provider created successfully',
      data,
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

// Update a provider, allowed for its owner or an admin.
export const updateProvider = async (req, res) => {
  try {
    const data = await tourProviderService.updateProvider(req.params.id, req.body, req.user);

    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

// Delete a provider together with its linked user account.
export const deleteProvider = async (req, res) => {
  try {
    await tourProviderService.deleteProvider(req.params.id);

    res.json({ success: true, message: 'Tour provider deleted successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// Aggregate the provider totals, the verified count and the average rating.
export const getProviderStats = async (req, res) => {
  try {
    const data = await tourProviderService.getProviderStats();

    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// Export every provider record without any filter.
export const exportProviders = async (req, res) => {
  try {
    const data = await tourProviderService.exportProviders();

    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// Mark a single provider as verified.
export const verifyProvider = async (req, res) => {
  try {
    const data = await tourProviderService.verifyProvider(req.params.id);

    res.json({ success: true, message: 'Provider verified successfully', data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
