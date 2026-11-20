// Itinerary routes for trip planning.
// They support shared public itineraries plus a full set of protected
// operations for creating, editing and generating itineraries.

import express from 'express';
import {
  generateItinerary,
  getTours,
  getItineraries,
  getItinerary,
  createItinerary,
  updateItinerary,
  deleteItinerary,
  addDestination,
  removeDestination,
  addActivityToDay,
  updateActivityInDay,
  updateDaySchedule,
  getSuggestedActivities,
  addPackageToDay,
  removePackageFromDay,
  removeActivityFromDay,
  toggleItinerarySharing,
  getPublicItineraryByShareId
} from '../../../controllers/user_side/trip/itineraryController.js';
import { protect } from '../../../middleware/auth.js';

const router = express.Router();

// Public route that returns a shared itinerary by its share id.
router.get('/share/:shareId', getPublicItineraryByShareId);

router.use(protect);

// List the current user itineraries and create a new one.
router.route('/')
  .get(getItineraries)
  .post(createItinerary);

// List the tours that can be added to an itinerary.
router.route('/tours')
  .get(getTours);

// Generate a full itinerary from the request body.
router.route('/generate')
  .post(generateItinerary);

// Regenerate an existing itinerary so its plan is refreshed.
router.route('/generate/:id')
  .post(generateItinerary);

// Read, update or delete a single itinerary.
router.route('/:id')
  .get(getItinerary)
  .put(updateItinerary)
  .delete(deleteItinerary);

// Toggle public sharing for an itinerary.
router.route('/:id/share')
  .patch(toggleItinerarySharing);

// Add or remove a destination on an itinerary.
router.route('/:id/destinations')
  .post(addDestination)
  .delete(removeDestination);

// Add an activity to a specific day.
router.route('/:itineraryId/day/:dayNumber/activity')
  .post(addActivityToDay);

// Update or delete a single activity on a specific day.
router.route('/:itineraryId/day/:dayNumber/activity/:activityId')
  .put(updateActivityInDay)
  .delete(removeActivityFromDay);

// Add a package to a specific day.
router.route('/:itineraryId/day/:dayNumber/package')
  .post(addPackageToDay);

// Remove a package from a specific day.
router.route('/:itineraryId/day/:dayNumber/package/:packageId')
  .delete(removePackageFromDay);

// Update the schedule for a specific day.
router.route('/:itineraryId/day/:dayNumber')
  .put(updateDaySchedule);

// List suggested activities for a destination.
router.route('/activities/suggested/:destinationId')
  .get(getSuggestedActivities);

export default router;
