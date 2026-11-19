// routes/itineraries.js - FIXED VERSION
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
  updateActivityInDay, // Import the new controller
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

// Public route for shared itineraries
router.get('/share/:shareId', getPublicItineraryByShareId);

router.use(protect);

router.route('/')
  .get(getItineraries)
  .post(createItinerary); // Using createItinerary for simple creation

router.route('/tours')
  .get(getTours); // Add route to fetch tours

router.route('/generate')
  .post(generateItinerary); // Separate route for smart generation

router.route('/generate/:id')
    .post(generateItinerary); // For updating

router.route('/:id')
  .get(getItinerary)
  .put(updateItinerary)
  .delete(deleteItinerary);

router.route('/:id/share')
  .patch(toggleItinerarySharing);

router.route('/:id/destinations')
  .post(addDestination)
  .delete(removeDestination);

router.route('/:itineraryId/day/:dayNumber/activity')
  .post(addActivityToDay);

router.route('/:itineraryId/day/:dayNumber/activity/:activityId')
  .put(updateActivityInDay) // Use the new, specific controller for updating a single activity
  .delete(removeActivityFromDay);

router.route('/:itineraryId/day/:dayNumber/package')
  .post(addPackageToDay);

router.route('/:itineraryId/day/:dayNumber/package/:packageId')
  .delete(removePackageFromDay);

router.route('/:itineraryId/day/:dayNumber')
  .put(updateDaySchedule);

router.route('/activities/suggested/:destinationId')
  .get(getSuggestedActivities);

  

export default router;
