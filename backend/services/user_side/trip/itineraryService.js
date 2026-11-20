// Itinerary service for the trip planning area.
// It supports building, editing and sharing personal travel itineraries and
// provides helper listings for the tours and activities offered to travelers.

import Itinerary from '../../../models/trip/Itinerary.js';
import Tour from '../../../models/catalog/Tour.js';
import Package from '../../../models/catalog/Package.js';
import Activity from '../../../models/trip/Activity.js';
import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import AppError from '../../../utils/AppError.js';

// Returns the active itineraries that belong to the user ordered by last update.
// A status filter and simple pagination are supported.
// Throws an AppError when the user id is not a valid identifier.
export const getUserItineraries = async (userId, query = {}) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid user ID', 400);
  }
  const { status, page = 1, limit = 10 } = query;
  const filter = { user: userId, isActive: true };
  if (status) filter.status = status;

  const itineraries = await Itinerary.find(filter)
    .populate('destinations', 'name priceRange images shortDescription')
    .sort({ updatedAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));
  return itineraries;
};

// Returns tours that can be added while building an itinerary.
// Each tour carries the price of its cheapest active package and that package id.
export const getTours = async (query = {}) => {
  const {
    page = 1,
    limit = 100,
    category,
    search,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = query;

  const filter = { isActive: { $ne: false } };
  if (category) filter.category = category;
  if (search) filter.title = { $regex: search, $options: 'i' };

  const sortOptions = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const tours = await Tour.find(filter)
    .populate('destination', 'name images')
    .populate('category', 'name')
    .sort(sortOptions)
    .skip(skip)
    .limit(parseInt(limit));

  // Find the cheapest active package for every tour so the form can show a starting price
  const toursWithPrice = await Promise.all(tours.map(async (tour) => {
    const cheapestPackage = await Package.findOne({ tour: tour._id, isActive: true })
      .sort({ price: 1 })
      .select('price _id');

    // Work on a plain object so extra fields can be attached safely
    const tourObject = tour.toObject();
    tourObject.price = cheapestPackage ? cheapestPackage.price : null;
    tourObject.cheapestPackageId = cheapestPackage ? cheapestPackage._id : null;
    // Restore the populated category because toObject may drop the populated shape
    tourObject.category = tour.category;
    return tourObject;
  }));

  const total = await Tour.countDocuments(filter);

  return { tours: toursWithPrice, total };
};

// Returns suggested activities for a destination ordered by rating.
// Optional interests and budget filters narrow the result set.
// Throws an AppError when the destination id is not a valid identifier.
export const getSuggestedActivities = async (destinationId, query = {}) => {
  const { interests, budget } = query;

  if (!mongoose.Types.ObjectId.isValid(destinationId)) {
    throw new AppError('Invalid destination ID', 400);
  }

  let queryFilter = { destination: destinationId };
  if (interests) {
    queryFilter.category = { $in: interests.split(',') };
  }
  if (budget) {
    queryFilter.cost = { $lte: parseInt(budget) };
  }

  const activities = await Activity.find(queryFilter)
    .populate('destination', 'name')
    .limit(20)
    .sort({ rating: -1 });

  return activities;
};

// Returns a single itinerary owned by the user with days, packages and activities populated.
// Throws an AppError when the user id is invalid or the itinerary is missing.
export const getItineraryById = async (userId, id) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid user ID', 400);
  }
  const itinerary = await Itinerary.findOne({ _id: id, user: userId })
    .populate('destinations', 'name priceRange images shortDescription')
    .populate('tours', 'title description images price')
    .populate({
      path: 'days',
      populate: [
        { path: 'destination', select: 'name _id' },
        { path: 'packages', model: 'Package', populate: { path: 'provider', select: 'companyName' } },
        { path: 'activities._id', model: 'Activity' }
      ]
    });
  if (!itinerary) throw new AppError('Itinerary not found', 404);
  return itinerary;
};

// Returns a shared itinerary located by its share id.
// Only itineraries flagged as public are returned.
// Throws an AppError when no public itinerary matches the share id.
export const getPublicItineraryByShareId = async (shareId) => {
  const itinerary = await Itinerary.findOne({ shareId: shareId, isPublic: true })
    .populate('destinations', 'name images shortDescription')
    .populate({
      path: 'days',
      populate: [
        { path: 'destination', select: 'name' },
        { path: 'packages', model: 'Package', populate: { path: 'provider', select: 'companyName' } }
      ]
    });

  if (!itinerary) throw new AppError('Public itinerary not found', 404);
  return itinerary;
};

// Creates a new itinerary for the user and returns the stored document.
// A name is required and the itinerary starts as active.
// Throws an AppError when the user id is invalid or the name is missing.
export const createItinerary = async (userId, body = {}) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid user ID', 400);
  }
  const { name, startDate, endDate, destinations, tours, travelers, interests, budget } = body;
  if (!name) {
    throw new AppError('Itinerary name is required', 400);
  }

  const newItinerary = new Itinerary({
    name,
    user: userId,
    startDate,
    endDate,
    destinations: destinations || [],
    tours,
    travelers,
    interests,
    budget,
    isActive: true,
  });
  await newItinerary.save();
  return newItinerary;
};

// Adds a destination to an itinerary when it is not already present.
// The total cost is recalculated and the updated itinerary is returned populated.
// Throws an AppError when an id is invalid or the itinerary is missing.
export const addDestination = async (userId, id, destinationId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid user ID', 400);
  }
  if (!mongoose.Types.ObjectId.isValid(destinationId)) {
    throw new AppError('Invalid destination ID', 400);
  }
  const itinerary = await Itinerary.findOne({ _id: id, user: userId });
  if (!itinerary) throw new AppError('Itinerary not found', 404);
  if (!itinerary.destinations.includes(destinationId)) {
    itinerary.destinations.push(destinationId);
    await calculateCost(itinerary);
    await itinerary.save();
  }
  const populated = await itinerary.populate('destinations', 'name priceRange images shortDescription');
  return populated;
};

// Adds an activity to a specific day of an itinerary.
// It accepts either a catalog activity id or an inline custom activity.
// The itinerary is repopulated before it is returned.
// Throws an AppError when the itinerary, the day or the catalog activity is missing.
export const addActivityToDay = async (userId, itineraryId, dayNumber, body = {}) => {
  const { activityId, time, customActivity } = body;

  const itinerary = await Itinerary.findOne({ _id: itineraryId, user: userId });
  if (!itinerary) {
    throw new AppError('Itinerary not found', 404);
  }

  const day = itinerary.days.find(d => d.day === parseInt(dayNumber));
  if (!day) {
    throw new AppError('Day not found', 404);
  }

  let activity;
  if (activityId) {
    const activityDoc = await Activity.findById(activityId);
    if (!activityDoc) {
      throw new AppError('Activity not found', 404);
    }
    // Build the subdocument from the catalog activity and apply sensible defaults
    activity = {
      name: activityDoc.name,
      time: time || '10:00 AM',
      cost: activityDoc.cost || 0,
      type: activityDoc.type,
      category: activityDoc.category,
      duration: activityDoc.duration || '2 hours',
      rating: activityDoc.rating || 4.0,
      description: activityDoc.description || ''
    };
  } else if (customActivity) {
    // Build the subdocument directly from the custom activity fields sent by the client
    activity = {
      name: customActivity.name,
      cost: customActivity.cost || 0,
      time: customActivity.time || '10:00 AM',
      type: customActivity.type || 'activity',
      duration: customActivity.duration || '1 hour',
      description: customActivity.description || ''
    };
  }

  day.activities.push(activity);
  await itinerary.save();

  // Recalculate the total cost after the change
  await calculateCost(itinerary);

  // Reload the itinerary with populated references before responding
  const populatedItinerary = await Itinerary.findById(itinerary._id).populate({
    path: 'days',
    populate: [
      { path: 'destination', select: 'name _id' },
      { path: 'packages', model: 'Package', populate: { path: 'provider', select: 'companyName' } },
    ]
  });

  const newActivity = day.activities[day.activities.length - 1];

  return {
    populatedItinerary,
    newActivity
  };
};

// Adds a package to a day and repeats it across the package duration when it spans several days.
// The total cost is recalculated and the updated itinerary is returned populated.
// Throws an AppError when an id is invalid or the itinerary, day or package is missing.
export const addPackageToDay = async (userId, itineraryId, dayNumber, packageId) => {
  if (!mongoose.Types.ObjectId.isValid(packageId)) {
    throw new AppError('Invalid package ID', 400);
  }

  const itinerary = await Itinerary.findOne({ _id: itineraryId, user: userId });
  if (!itinerary) {
    throw new AppError('Itinerary not found', 404);
  }

  const day = itinerary.days.find(d => d.day === parseInt(dayNumber));
  if (!day) {
    throw new AppError('Day not found', 404);
  }

  const pkg = await Package.findById(packageId);
  if (!pkg) {
    throw new AppError('Package not found', 404);
  }

  // Spread a multiday package across every day it covers
  const durationInDays = parseInt(pkg.duration) || 1;
  const startDayIndex = itinerary.days.findIndex(d => d.day === parseInt(dayNumber));

  if (startDayIndex === -1) {
    throw new AppError('Start day not found', 404);
  }

  for (let i = 0; i < durationInDays; i++) {
    const currentDayIndex = startDayIndex + i;
    if (currentDayIndex < itinerary.days.length) {
      const currentDay = itinerary.days[currentDayIndex];
      if (!currentDay.packages.includes(packageId)) {
        currentDay.packages.push(packageId);
      }
    }
  }

  await itinerary.save();

  // Reload with populated references for the cost calculation and the response
  const populatedItinerary = await Itinerary.findById(itinerary._id).populate({
    path: 'days',
    populate: [
      { path: 'destination', select: 'name _id' },
      {
        path: 'packages',
        model: 'Package',
        // Populate the tour reference so the cost calculation has the data it needs
        populate: { path: 'tour', select: '_id' }
      }
    ]
  });

  await calculateCost(populatedItinerary);

  return populatedItinerary;
};

// Creates a standalone activity document and returns it.
// A name and a destination are required.
// Throws an AppError when either of them is missing.
export const createActivity = async (body = {}) => {
  const { name, cost, duration, destination, type, category, time } = body;

  if (!name || !destination) {
    throw new AppError('Name and destination are required', 400);
  }

  const newActivity = new Activity({
    name,
    cost,
    duration,
    destination,
    type,
    category,
    time,
  });

  await newActivity.save();
  return newActivity;
};

// Updates an itinerary owned by the user and returns the updated document.
// Throws an AppError when the user id is invalid or the itinerary is missing.
export const updateItinerary = async (userId, id, updates) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid user ID', 400);
  }
  // The client sends the full set of editable fields rather than a single value
  const itinerary = await Itinerary.findOneAndUpdate(
    { _id: id, user: userId },
    updates,
    { new: true }
  );
  if (!itinerary) throw new AppError('Itinerary not found', 404);
  return itinerary;
};

// Updates one activity inside a specific day of an itinerary.
// The total cost is recalculated and the updated itinerary is returned populated.
// Throws an AppError when the itinerary, the day or the activity is missing.
export const updateActivityInDay = async (userId, itineraryId, dayNumber, activityId, updates) => {
  const itinerary = await Itinerary.findOne({ _id: itineraryId, user: userId });
  if (!itinerary) {
    throw new AppError('Itinerary not found', 404);
  }

  const day = itinerary.days.find(d => d.day === parseInt(dayNumber));
  if (!day) {
    throw new AppError('Day not found', 404);
  }

  const activity = day.activities.id(activityId);
  if (!activity) {
    throw new AppError('Activity not found in this day', 404);
  }

  // Merge the incoming fields into the activity subdocument
  Object.assign(activity, updates);

  await itinerary.save();
  await calculateCost(itinerary);

  // Reload the itinerary with populated references before responding
  const populatedItinerary = await Itinerary.findById(itinerary._id).populate({
    path: 'days',
    populate: [
      { path: 'destination', select: 'name _id' },
      { path: 'packages', model: 'Package', populate: { path: 'provider', select: 'companyName' } },
    ]
  });

  return populatedItinerary;
};

// Replaces the schedule sections of a specific day in an itinerary.
// The total cost is recalculated and the updated itinerary is returned populated.
// Throws an AppError when the itinerary or the day is missing.
export const updateDaySchedule = async (userId, itineraryId, dayNumber, body = {}) => {
  const { activities, accommodation, transportation } = body;

  const itinerary = await Itinerary.findOne({ _id: itineraryId, user: userId });
  if (!itinerary) {
    throw new AppError('Itinerary not found', 404);
  }

  const dayIndex = itinerary.days.findIndex(d => d.day === parseInt(dayNumber));
  if (dayIndex === -1) {
    throw new AppError('Day not found', 404);
  }

  if (activities) itinerary.days[dayIndex].activities = activities;
  if (accommodation) itinerary.days[dayIndex].accommodation = accommodation;
  if (transportation) itinerary.days[dayIndex].transportation = transportation;

  await itinerary.save();
  await calculateCost(itinerary);

  // Reload the itinerary with populated references before responding
  const populatedItinerary = await Itinerary.findById(itinerary._id).populate({
    path: 'days',
    populate: [
      { path: 'destination', select: 'name _id' },
      { path: 'packages', model: 'Package', populate: { path: 'provider', select: 'companyName' } },
    ]
  });

  return populatedItinerary;
};

// Toggles the public sharing flag of an itinerary.
// A share id is generated the first time the itinerary becomes public.
// Only the public flag and the share id are returned.
// Throws an AppError when the itinerary is missing.
export const toggleItinerarySharing = async (userId, id) => {
  const itinerary = await Itinerary.findOne({ _id: id, user: userId });
  if (!itinerary) {
    throw new AppError('Itinerary not found', 404);
  }

  // Flip the public flag
  itinerary.isPublic = !itinerary.isPublic;

  // Create a share id when the itinerary becomes public for the first time
  if (itinerary.isPublic && !itinerary.shareId) {
    itinerary.shareId = uuidv4();
  }

  await itinerary.save();

  return {
    isPublic: itinerary.isPublic,
    shareId: itinerary.shareId
  };
};

// Removes a destination from an itinerary and recalculates the total cost.
// The updated itinerary is returned populated.
// Throws an AppError when an id is invalid or the itinerary is missing.
export const removeDestination = async (userId, id, destinationId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid user ID', 400);
  }
  if (!mongoose.Types.ObjectId.isValid(destinationId)) {
    throw new AppError('Invalid destination ID', 400);
  }
  const itinerary = await Itinerary.findOne({ _id: id, user: userId });
  if (!itinerary) throw new AppError('Itinerary not found', 404);
  itinerary.destinations = itinerary.destinations.filter(id => id.toString() !== destinationId);
  await calculateCost(itinerary);
  await itinerary.save();
  const populated = await itinerary.populate('destinations', 'name priceRange images shortDescription');
  return populated;
};

// Deletes an itinerary owned by the user and returns the removed document.
// Throws an AppError when the user id is invalid or the itinerary is missing.
export const deleteItinerary = async (userId, id) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid user ID', 400);
  }
  const itinerary = await Itinerary.findOneAndDelete({ _id: id, user: userId });
  if (!itinerary) throw new AppError('Itinerary not found', 404);
  return itinerary;
};

// Removes an activity from a specific day of an itinerary.
// The total cost is recalculated and the updated itinerary is returned populated.
// Throws an AppError when an id is invalid or the itinerary or the day is missing.
export const removeActivityFromDay = async (userId, itineraryId, dayNumber, activityId) => {
  if (!mongoose.Types.ObjectId.isValid(activityId)) {
    throw new AppError('Invalid activity ID', 400);
  }

  const itinerary = await Itinerary.findOne({ _id: itineraryId, user: userId });
  if (!itinerary) {
    throw new AppError('Itinerary not found', 404);
  }

  const day = itinerary.days.find(d => d.day === parseInt(dayNumber));
  if (!day) {
    throw new AppError('Day not found', 404);
  }

  // Drop the matching activity by its unique id
  day.activities = day.activities.filter(act => act._id.toString() !== activityId);

  await itinerary.save();

  // Recalculate the total cost after the change
  await calculateCost(itinerary);

  // Reload the itinerary with populated references before responding
  const populatedItinerary = await Itinerary.findById(itinerary._id).populate({
    path: 'days',
    populate: [
      { path: 'destination', select: 'name _id' },
      { path: 'packages', model: 'Package', populate: { path: 'provider', select: 'companyName' } },
    ]
  });

  return populatedItinerary;
};

// Removes a package from every day of an itinerary where it appears.
// The total cost is recalculated and the updated itinerary is returned populated.
// Throws an AppError when an id is invalid or the itinerary or the day is missing.
export const removePackageFromDay = async (userId, itineraryId, dayNumber, packageId) => {
  if (!mongoose.Types.ObjectId.isValid(packageId)) {
    throw new AppError('Invalid package ID', 400);
  }

  const itinerary = await Itinerary.findOne({ _id: itineraryId, user: userId });
  if (!itinerary) {
    throw new AppError('Itinerary not found', 404);
  }

  const day = itinerary.days.find(d => d.day === parseInt(dayNumber));
  if (!day) {
    throw new AppError('Day not found', 404);
  }

  // A multiday package may sit on several days so clear it everywhere
  itinerary.days.forEach(d => {
    d.packages = d.packages.filter(id => id.toString() !== packageId);
  });

  await itinerary.save();

  // Reload with populated references for the cost calculation and the response
  const populatedItinerary = await Itinerary.findById(itinerary._id).populate({
    path: 'days',
    populate: [
      { path: 'destination', select: 'name _id' },
      {
        path: 'packages',
        model: 'Package',
        // Populate the tour reference so the cost calculation has the data it needs
        populate: { path: 'tour', select: '_id' }
      }
    ]
  });

  await calculateCost(populatedItinerary);

  return populatedItinerary;
};

// Recomputes the total cost of an itinerary from its packages and activities.
// A package is counted once even when it spans several days and activities add their own cost.
// The recalculated total is stored on the itinerary and returned.
const calculateCost = async (itinerary) => {
  try {
    let totalCost = 0;
    // Track packages that were already counted so a multiday package is charged once
    const countedPackageIds = new Set();
    const populatedItinerary = await Itinerary.findById(itinerary._id).populate({
      path: 'days',
      populate: [
        { path: 'packages', model: 'Package' },
        { path: 'activities._id', model: 'Activity' }
      ]
    });

    populatedItinerary.days.forEach(day => {
      const packagesCost = day.packages.reduce((sum, pkg) => {
        if (!countedPackageIds.has(pkg._id.toString())) {
          countedPackageIds.add(pkg._id.toString());
          return sum + (pkg.price || 0);
        }
        return sum;
      }, 0);
      const activitiesCost = day.activities.reduce((sum, act) => sum + (act.cost || 0), 0);
      totalCost += packagesCost + activitiesCost;
    });
    // Round the stored total to two decimal places
    itinerary.totalCost = Math.round(totalCost * 100) / 100;
    await itinerary.save();
    return itinerary.totalCost;
  } catch (error) {
    throw new Error(`Error calculating cost: ${error.message}`);
  }
};

// Builds a day by day plan for an existing itinerary and saves it.
// In smart mode it also tries to place affordable packages and varied daily activities.
// The required dates and destinations are validated before any generation happens.
// The final itinerary is returned with populated references.
export const generateItinerary = async (userId, id, smart) => {
  const existingItinerary = await Itinerary.findOne({ _id: id, user: userId });
  if (!existingItinerary) {
    throw new AppError('Itinerary not found', 404);
  }

  const { startDate, endDate, destinations, budget } = existingItinerary;

  if (!startDate || !endDate || !destinations || destinations.length === 0) {
    throw new AppError('Missing essential data (dates, destinations) for itinerary generation.', 400);
  }

  if (new Date(startDate) > new Date(endDate)) {
    throw new AppError('Start date cannot be after the end date.', 400);
  }

  // Smart plan budget allocation
  // Calculate the number of trip days used to distribute the food budget
  const tripDurationDays = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1;
  // Allocate roughly fifteen percent of the budget to daily food and small activities
  const dailyFoodBudget = budget > 0 ? (budget * 0.15) / tripDurationDays : 500;
  const lunchCost = Math.floor(dailyFoodBudget * 0.4);
  const dinnerCost = Math.floor(dailyFoodBudget * 0.6);

  // Prepare varied activity pools used to fill each generated day
  const morningActivitiesPool = [
    { name: 'Morning Exploration & Coffee', description: 'Start the day by exploring the local area and enjoying a traditional Ethiopian coffee.', cost: 100, type: 'activity', duration: '2 hours', time: '09:00 AM' },
    { name: 'Visit a Local Market', description: 'Immerse yourself in the sights and sounds of a bustling local market.', cost: 0, type: 'activity', duration: '2.5 hours', time: '09:30 AM' },
    { name: 'Sunrise Photography Session', description: 'Capture the beautiful morning light over the landscape.', cost: 0, type: 'activity', duration: '1.5 hours', time: '06:30 AM' },
    { name: 'Historical Site Visit', description: 'Explore a key historical landmark in the area.', cost: 250, type: 'activity', duration: '3 hours', time: '09:00 AM' },
    { name: 'Guided Architectural Tour', description: 'A guided tour focusing on the unique architectural styles of the region.', cost: 200, type: 'activity', duration: '2 hours', time: '10:00 AM' },
    { name: 'Nature Walk or Gentle Hike', description: 'A relaxing walk through a scenic local trail or park.', cost: 0, type: 'activity', duration: '2 hours', time: '08:30 AM' },
    { name: 'Visit a Religious Site', description: 'Explore a significant church, mosque, or monastery.', cost: 150, type: 'activity', duration: '2 hours', time: '10:00 AM' },
    { name: 'Early Morning Bird Watching', description: 'Spot local and endemic bird species with a guide.', cost: 300, type: 'activity', duration: '2.5 hours', time: '06:00 AM' },
  ];

  const afternoonActivitiesPool = [
    { name: 'Lunch at a Local Restaurant', description: 'Taste authentic local cuisine.', cost: lunchCost, type: 'meal', duration: '1 hour', time: '01:00 PM' },
    { name: 'Museum Visit', description: 'Discover local history and art at a nearby museum.', cost: 150, type: 'activity', duration: '2 hours', time: '02:30 PM' },
    { name: 'Relax at a Cafe', description: 'Take a break and enjoy the local atmosphere at a popular cafe.', cost: 100, type: 'activity', duration: '1 hour', time: '04:00 PM' },
    { name: 'Cultural Workshop', description: 'Participate in a local craft-making or cooking class.', cost: 400, type: 'cultural', duration: '2.5 hours', time: '02:00 PM' },
    { name: 'Souvenir Shopping', description: 'Browse local shops for unique souvenirs and handicrafts.', cost: 0, type: 'activity', duration: '1.5 hours', time: '03:30 PM' },
    { name: 'Boat Trip on a Lake or River', description: 'Enjoy a scenic boat tour on the water.', cost: 500, type: 'activity', duration: '2 hours', time: '03:00 PM' },
    { name: 'Visit a Viewpoint', description: 'Hike or drive to a panoramic viewpoint for great photos.', cost: 50, type: 'activity', duration: '1.5 hours', time: '04:30 PM' },
    { name: 'Explore a Different Neighborhood', description: 'Wander through a different part of the city to see another side of it.', cost: 0, type: 'activity', duration: '2 hours', time: '03:00 PM' },
  ];

  const eveningActivitiesPool = [
    { name: 'Evening Dinner', description: 'Relax and enjoy dinner at a recommended restaurant.', cost: dinnerCost, type: 'meal', duration: '1.5 hours', time: '07:00 PM' },
    { name: 'Traditional Music Performance', description: 'Experience local culture with a live music and dance show.', cost: 300, type: 'cultural', duration: '2 hours', time: '08:00 PM' },
    { name: 'Sunset Viewing', description: 'Find a scenic spot to watch the sunset.', cost: 0, type: 'activity', duration: '1 hour', time: '06:00 PM' },
    { name: 'Stargazing Session', description: 'Enjoy the clear night sky away from city lights.', cost: 0, type: 'activity', duration: '1 hour', time: '09:00 PM' },
    { name: 'Evening Stroll', description: 'A leisurely walk to experience the city\'s nightlife and ambiance.', cost: 0, type: 'activity', duration: '1 hour', time: '08:30 PM' },
    { name: 'Night Market Visit', description: 'Explore a local night market for food and crafts.', cost: 100, type: 'activity', duration: '2 hours', time: '07:30 PM' },
    { name: 'Attend a Local Event', description: 'Check for local concerts, film screenings, or community events.', cost: 200, type: 'cultural', duration: '2.5 hours', time: '08:00 PM' },
    { name: 'Fine Dining Experience', description: 'Enjoy an upscale dinner at a top-rated restaurant.', cost: dinnerCost * 2, type: 'meal', duration: '2 hours', time: '07:30 PM' },
  ];

  const days = [];
  let currentDate = new Date(startDate);
  let dayIndex = 1;

  // Smart generation logic begins here
  let availablePackages = [];
  if (smart === 'true') {
    // Collect the tours that belong to the chosen destinations
    const toursInDestinations = await Tour.find({ destination: { $in: destinations } }).select('_id');
    const tourIds = toursInDestinations.map(t => t._id);

    // Collect affordable packages for those tours
    availablePackages = await Package.find({
      tour: { $in: tourIds },
      price: { $lte: budget || 1000000 },
      isActive: true
    }).populate('tour', 'destination').sort({ price: -1 });
  }

  let remainingBudget = budget || 0;
  const usedPackageIds = new Set();

  while (currentDate <= new Date(endDate)) {
    const destId = destinations[(dayIndex - 1) % destinations.length];
    let dayPackages = [];
    let dayActivities = [];

    // In smart mode try to place one affordable package on this day
    if (smart === 'true' && availablePackages.length > 0) {
      // Place the first suitable package for this day
      for (let i = 0; i < availablePackages.length; i++) {
        const pkg = availablePackages[i];
        // Only use a package that matches the day destination and was not used yet
        if (pkg.tour && pkg.tour.destination &&
          pkg.tour.destination.toString() === destId.toString() &&
          !usedPackageIds.has(pkg._id.toString()) &&
          pkg.price <= remainingBudget
        ) {
          dayPackages.push(pkg._id);
          usedPackageIds.add(pkg._id.toString());
          remainingBudget -= pkg.price;
          break;
        }
      }

      // Cycle through the activity pools to give each day a varied schedule
      const morningActivity = morningActivitiesPool[(dayIndex - 1) % morningActivitiesPool.length];
      const afternoonActivity = afternoonActivitiesPool[(dayIndex - 1) % afternoonActivitiesPool.length];
      const eveningActivity = eveningActivitiesPool[(dayIndex - 1) % eveningActivitiesPool.length];

      dayActivities.push(morningActivity, afternoonActivity, eveningActivity);
    }

    // Append the finished day to the plan
    days.push({
      day: dayIndex,
      date: new Date(currentDate),
      destination: destId,
      packages: dayPackages,
      activities: dayActivities,
    });

    currentDate.setDate(currentDate.getDate() + 1);
    dayIndex++;
  }

  existingItinerary.days = days;
  existingItinerary.status = 'planned';
  await existingItinerary.save();

  // Recalculate the total cost once the days are built
  await calculateCost(existingItinerary);

  const itinerary = await Itinerary.findById(existingItinerary._id)
    .populate('destinations', 'name priceRange images shortDescription location')
    .populate({
      path: 'days',
      populate: [{ path: 'destination', select: 'name _id' }, { path: 'packages', model: 'Package' }]
    });

  return itinerary;
};
