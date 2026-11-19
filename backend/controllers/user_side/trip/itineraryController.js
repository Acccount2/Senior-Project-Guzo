// itineraryController.js - COMPLETE FIXED VERSION
import * as itineraryService from '../../../services/user_side/trip/itineraryService.js';
import AppError from '../../../utils/AppError.js';

// Get all user itineraries
export const getUserItineraries = async (req, res) => {
  try {
    const data = await itineraryService.getUserItineraries(req.user.id, req.query);
    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error fetching itineraries', error: error.message });
  }
};

// Get all tours for itinerary building
export const getTours = async (req, res) => {
  try {
    const { tours, total } = await itineraryService.getTours(req.query);

    res.json({ success: true, data: tours, total });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({
      success: false,
      message: 'Error fetching tours',
      error: error.message
    });
  }
};

// Get suggested activities for a destination
export const getSuggestedActivities = async (req, res) => {
  try {
    const { destinationId } = req.params;

    const data = await itineraryService.getSuggestedActivities(destinationId, req.query);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({
      success: false,
      message: 'Error fetching activities',
      error: error.message
    });
  }
};

// Get user itineraries (alias for getUserItineraries)
export const getItineraries = getUserItineraries;

// Get single itinerary
export const getItineraryById = async (req, res) => {
  try {
    const data = await itineraryService.getItineraryById(req.user.id, req.params.id);
    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error fetching itinerary', error: error.message });
  }
};

// Get itinerary by ID (alias for getItineraryById)
export const getItinerary = getItineraryById;

// Get public itinerary by shareId
export const getPublicItineraryByShareId = async (req, res) => {
  try {
    const { shareId } = req.params;
    const data = await itineraryService.getPublicItineraryByShareId(shareId);

    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error fetching public itinerary', error: error.message });
  }
};

// Create new itinerary
export const createItinerary = async (req, res) => {
  try {
    const data = await itineraryService.createItinerary(req.user.id, req.body);
    res.status(201).json({ success: true, data, message: 'Itinerary created' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: 'Error creating itinerary', error: error.message });
  }
};

// Add destination
export const addDestination = async (req, res) => {
  try {
    const { destinationId } = req.body;
    const data = await itineraryService.addDestination(req.user.id, req.params.id, destinationId);
    res.json({ success: true, data, message: 'Destination added' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error adding destination', error: error.message });
  }
};

// Add activity to specific day
export const addActivityToDay = async (req, res) => {
  try {
    const { itineraryId, dayNumber } = req.params;
    const userId = req.user.id;

    const { populatedItinerary, newActivity } = await itineraryService.addActivityToDay(userId, itineraryId, dayNumber, req.body);

    res.json({
      success: true,
      data: populatedItinerary,
      newActivity: newActivity,
      message: 'Activity added successfully'
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({
      success: false,
      message: 'Error adding activity',
      error: error.message
    });
  }
};

// Add package to a specific day
export const addPackageToDay = async (req, res) => {
  try {
    const { itineraryId, dayNumber } = req.params;
    const { packageId } = req.body;
    const userId = req.user.id;

    const data = await itineraryService.addPackageToDay(userId, itineraryId, dayNumber, packageId);

    res.json({ success: true, data, message: 'Package added successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error adding package', error: error.message });
  }
};

// Create a new activity
export const createActivity = async (req, res) => {
  try {
    const data = await itineraryService.createActivity(req.body);

    res.status(201).json({ success: true, data, message: 'Activity created' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: 'Error creating activity', error: error.message });
  }
};

// Update itinerary name
export const updateItinerary = async (req, res) => {
  try {
    // The form now sends all fields for an update, not just the name.
    const data = await itineraryService.updateItinerary(req.user.id, req.params.id, req.body);
    res.json({ success: true, data, message: 'Itinerary updated' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: 'Error updating itinerary', error: error.message });
  }
};

// New controller to update a single activity
export const updateActivityInDay = async (req, res) => {
  try {
    const { itineraryId, dayNumber, activityId } = req.params;
    const updates = req.body; // e.g., { name: 'New Name', cost: 150 }
    const userId = req.user.id;

    const data = await itineraryService.updateActivityInDay(userId, itineraryId, dayNumber, activityId, updates);

    res.json({ success: true, data, message: 'Activity updated successfully' });

  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    console.error(`[updateActivityInDay] Error:`, error);
    res.status(500).json({ success: false, message: 'Error updating activity', error: error.message });
  }
};

// Update day schedule
export const updateDaySchedule = async (req, res) => {
  try {
    const { itineraryId, dayNumber } = req.params;
    const userId = req.user.id;

    const data = await itineraryService.updateDaySchedule(userId, itineraryId, dayNumber, req.body);

    res.json({
      success: true,
      data,
      message: 'Day schedule updated successfully'
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({
      success: false,
      message: 'Error updating schedule',
      error: error.message
    });
  }
};

// Toggle itinerary sharing
export const toggleItinerarySharing = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const data = await itineraryService.toggleItinerarySharing(userId, id);

    res.json({
      success: true,
      message: `Itinerary is now ${data.isPublic ? 'public' : 'private'}.`,
      data: {
        isPublic: data.isPublic,
        shareId: data.shareId
      }
    });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error updating sharing status', error: error.message });
  }
};

// Remove destination
export const removeDestination = async (req, res) => {
  try {
    const { destinationId } = req.body;
    const data = await itineraryService.removeDestination(req.user.id, req.params.id, destinationId);
    res.json({ success: true, data, message: 'Destination removed' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error removing destination', error: error.message });
  }
};

// Delete itinerary
export const deleteItinerary = async (req, res) => {
  try {
    await itineraryService.deleteItinerary(req.user.id, req.params.id);
    res.json({ success: true, message: 'Itinerary deleted' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error deleting itinerary', error: error.message });
  }
};

// Remove activity from a specific day
export const removeActivityFromDay = async (req, res) => {
  try {
    const { itineraryId, dayNumber, activityId } = req.params;
    const userId = req.user.id;

    const data = await itineraryService.removeActivityFromDay(userId, itineraryId, dayNumber, activityId);

    res.json({ success: true, data, message: 'Activity removed successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error removing activity', error: error.message });
  }
};

// Remove package from a specific day
export const removePackageFromDay = async (req, res) => {
  try {
    const { itineraryId, dayNumber, packageId } = req.params;
    const userId = req.user.id;

    const data = await itineraryService.removePackageFromDay(userId, itineraryId, dayNumber, packageId);

    res.json({ success: true, data, message: 'Package removed successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Error removing package', error: error.message });
  }
};

// Simplified itinerary generation
export const generateItinerary = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const { smart } = req.query; // New query param to trigger smart generation

  try {
    const itinerary = await itineraryService.generateItinerary(userId, id, smart);

    res.status(201).json({
      success: true,
      data: itinerary,
      message: 'Itinerary generated successfully'
    });

  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    console.error(`[generateItinerary] Error generating itinerary for ID ${id}:`, error);
    res.status(500).json({
      success: false,
      message: 'Error generating itinerary',
      error: error.message
    });
  }
};
