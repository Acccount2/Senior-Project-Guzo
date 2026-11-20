// Tour departure controller for the admin side. It exposes handlers to list,
// create, update, delete and auto generate tour departures through the departure
// service.

import * as tourDepartureService from '../../../services/admin_side/catalog/tourDepartureService.js';
import AppError from '../../../utils/AppError.js';

// Return all departures that match the query filters.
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

// Create a new departure from the request body.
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

// Update an existing departure using the id from the request parameters.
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

// Remove a departure identified by the id in the request parameters.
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

// Generate departures for a package and report how many were created.
export const generateDepartures = async (req, res) => {
  try {
    const data = await tourDepartureService.generateDepartures(req.body);

    // When nothing new was needed, reply with an empty result and a short notice.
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
