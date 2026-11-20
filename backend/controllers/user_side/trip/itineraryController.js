// Itinerary controller for the user side trip module.
// It exposes handlers that cover the full itinerary lifecycle, including
// listing user itineraries, browsing tours and activities, creating and
// updating itineraries, managing destinations, activities and packages inside
// individual days, toggling public sharing and generating a plan. All handlers
// delegate the real work to the itinerary service and translate AppError
// instances into HTTP responses.

import * as itineraryService from '../../../services/user_side/trip/itineraryService.js';
import AppError from '../../../utils/AppError.js';

// Return the itineraries that belong to the authenticated user.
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

// Return the tours that can be used when building an itinerary.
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

// Return suggested activities for the destination in the route parameters.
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

// Alias that exposes the user itinerary list under a shorter name.
export const getItineraries = getUserItineraries;

// Return a single itinerary owned by the authenticated user.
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

// Alias that exposes the single itinerary lookup under a shorter name.
export const getItinerary = getItineraryById;

// Return a public itinerary using its share identifier.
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

// Create a new itinerary owned by the authenticated user.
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

// Add a destination to an existing itinerary.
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

// Add an activity to a specific day of an itinerary.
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

// Add a package to a specific day of an itinerary.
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

// Create a reusable activity record.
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

// Update the fields of an existing itinerary.
export const updateItinerary = async (req, res) => {
  try {
    // The client sends the complete set of fields for the update.
    const data = await itineraryService.updateItinerary(req.user.id, req.params.id, req.body);
    res.json({ success: true, data, message: 'Itinerary updated' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: 'Error updating itinerary', error: error.message });
  }
};

// Update a single activity inside a specific day of an itinerary.
export const updateActivityInDay = async (req, res) => {
  try {
    const { itineraryId, dayNumber, activityId } = req.params;
    const updates = req.body;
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

// Replace the schedule of a specific day in an itinerary.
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

// Toggle the public sharing state of an itinerary and return its share identifier.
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

// Remove a destination from an itinerary.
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

// Delete an itinerary owned by the authenticated user.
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

// Remove an activity from a specific day of an itinerary.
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

// Remove a package from a specific day of an itinerary.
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

// Generate a complete itinerary for the identifier in the route parameters.
export const generateItinerary = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const { smart } = req.query;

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
