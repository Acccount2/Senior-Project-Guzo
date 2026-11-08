// controllers/destinations/tourDepartureController.js
import * as tourDepartureService from '../../services/destinations/tourDepartureService.js';
import AppError from '../../utils/AppError.js';

// @desc    Get all departures (admin)
// @route   GET /api/admin/departures
// @access  Private/Admin
export const getAllDepartures = async (req, res) => {
  try {
    const data = await tourDepartureService.getAllDepartures(req.query);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all departures for a package
// @route   GET /api/departures/package/:packageId
// @access  Public
export const getDeparturesByPackage = async (req, res) => {
  try {
    const data = await tourDepartureService.getDeparturesByPackage(req.params.packageId, req.query);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all departures for a tour
// @route   GET /api/departures/tour/:tourId
// @access  Public
export const getDeparturesByTour = async (req, res) => {
  try {
    const data = await tourDepartureService.getDeparturesByTour(req.params.tourId, req.query);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get a single TourDeparture by ID, populated with package and tour details
export const getDepartureById = async (req, res) => {
  try {
    const data = await tourDepartureService.getDepartureById(req.params.id);
    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: "Error fetching tour departure." });
  }
};

// @desc    Create a new departure
// @route   POST /api/admin/departures
// @access  Private/Admin
export const createDeparture = async (req, res) => {
  try {
    const data = await tourDepartureService.createDeparture(req.body);

    res.status(201).json({
      success: true,
      data,
      message: 'Departure created successfully'
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update a departure
// @route   PUT /api/admin/departures/:id
// @access  Private/Admin
export const updateDeparture = async (req, res) => {
  try {
    const data = await tourDepartureService.updateDeparture(req.params.id, req.body);

    res.json({
      success: true,
      data,
      message: 'Departure updated successfully'
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete a departure
// @route   DELETE /api/admin/departures/:id
// @access  Private/Admin
export const deleteDeparture = async (req, res) => {
  try {
    await tourDepartureService.deleteDeparture(req.params.id);

    res.json({
      success: true,
      message: 'Departure deleted successfully'
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Generate departures for a package
// @route   POST /api/admin/departures/generate
// @access  Private/Admin
export const generateDepartures = async (req, res) => {
  try {
    const data = await tourDepartureService.generateDepartures(req.body);

    if (data.length === 0) {
      return res.json({
        success: true,
        message: 'No new departures to create',
        data: []
      });
    }

    res.status(201).json({
      success: true,
      data,
      message: `${data.length} departures created successfully`
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};
