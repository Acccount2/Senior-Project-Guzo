// itineraryController.js - COMPLETE FIXED VERSION
import Itinerary from '../models/Itinerary.js';
import Tour from '../models/Destinations/Tour.js';
import Destination from '../models/Destinations/Destination.js';
import Category from '../models/Destinations/Category.js';
import Package from '../models/Destinations/Package.js';
import Activity from '../models/Activity.js';
import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

// Cost calculation (real-time estimation based on destination priceRange)
export const calculateCost = async (itinerary) => {
  try {
    let totalCost = 0;
    const countedPackageIds = new Set(); // Keep track of packages already costed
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
    itinerary.totalCost = Math.round(totalCost * 100) / 100; // Round to 2 decimals
    await itinerary.save();
    return itinerary.totalCost;
  } catch (error) {
    throw new Error(`Error calculating cost: ${error.message}`);
  }
};

// Get all user itineraries
export const getUserItineraries = async (req, res) => {
  try {
    const userId = req.user.id; // From auth middleware
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }
    const { status, page = 1, limit = 10 } = req.query;
    const filter = { user: userId, isActive: true };
    if (status) filter.status = status;

    const itineraries = await Itinerary.find(filter)
      .populate('destinations', 'name priceRange images shortDescription')
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ success: true, data: itineraries });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching itineraries', error: error.message });
  }
};

// Get all tours for itinerary building
export const getTours = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 100, // Default to a higher limit for the form
      category,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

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

    // For each tour, find the minimum package price and attach it.
    const toursWithPrice = await Promise.all(tours.map(async (tour) => {
      const cheapestPackage = await Package.findOne({ tour: tour._id, isActive: true })
        .sort({ price: 1 })
        .select('price _id');
      
      // Convert to a plain object to attach the price
      const tourObject = tour.toObject();
      tourObject.price = cheapestPackage ? cheapestPackage.price : null;
      tourObject.cheapestPackageId = cheapestPackage ? cheapestPackage._id : null;
      // Manually re-attach the populated category object, which toObject() might not preserve as expected
      tourObject.category = tour.category; 
      return tourObject;
    }));

    const total = await Tour.countDocuments(filter);

    res.json({ success: true, data: toursWithPrice, total });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching tours', 
      error: error.message 
    });
  }
};


// Get single itinerary
export const getItineraryById = async (req, res) => {
  try {
    const userId = req.user.id;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }
    const itinerary = await Itinerary.findOne({ _id: req.params.id, user: userId })
      .populate('destinations', 'name priceRange images shortDescription')
      .populate('tours', 'title description images price') // Populate top-level tours
      .populate({
        path: 'days',
        populate: [
          { path: 'destination', select: 'name _id' },
          { path: 'packages', model: 'Package', populate: { path: 'provider', select: 'companyName' } },
          { path: 'activities._id', model: 'Activity' }
        ]
      });
    if (!itinerary) return res.status(404).json({ success: false, message: 'Itinerary not found' });
    res.json({ success: true, data: itinerary });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching itinerary', error: error.message });
  }
};

// Create new itinerary
export const createItinerary = async (req, res) => {
  try {
    const userId = req.user.id;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }
    const { name, startDate, endDate, destinations, tours, travelers, interests, budget } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Itinerary name is required' });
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
    res.status(201).json({ success: true, data: newItinerary, message: 'Itinerary created' });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Error creating itinerary', error: error.message });
  }
};

// Update itinerary name
export const updateItinerary = async (req, res) => {
  try {
    const userId = req.user.id;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }
    // The form now sends all fields for an update, not just the name.
    const updates = req.body;
    const itinerary = await Itinerary.findOneAndUpdate(
      { _id: req.params.id, user: userId },
      updates,
      { new: true }
    );
    if (!itinerary) return res.status(404).json({ success: false, message: 'Itinerary not found' });
    res.json({ success: true, data: itinerary, message: 'Itinerary updated' });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Error updating itinerary', error: error.message });
  }
};

// Add destination
export const addDestination = async (req, res) => {
  try {
    const userId = req.user.id;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }
    const { destinationId } = req.body;
    if (!mongoose.Types.ObjectId.isValid(destinationId)) {
      return res.status(400).json({ success: false, message: 'Invalid destination ID' });
    }
    const itinerary = await Itinerary.findOne({ _id: req.params.id, user: userId });
    if (!itinerary) return res.status(404).json({ success: false, message: 'Itinerary not found' });
    if (!itinerary.destinations.includes(destinationId)) {
      itinerary.destinations.push(destinationId);
      await calculateCost(itinerary);
      await itinerary.save();
    }
    const populated = await itinerary.populate('destinations', 'name priceRange images shortDescription');
    res.json({ success: true, data: populated, message: 'Destination added' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error adding destination', error: error.message });
  }
};

// Remove destination
export const removeDestination = async (req, res) => {
  try {
    const userId = req.user.id;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }
    const { destinationId } = req.body;
    if (!mongoose.Types.ObjectId.isValid(destinationId)) {
      return res.status(400).json({ success: false, message: 'Invalid destination ID' });
    }
    const itinerary = await Itinerary.findOne({ _id: req.params.id, user: userId });
    if (!itinerary) return res.status(404).json({ success: false, message: 'Itinerary not found' });
    itinerary.destinations = itinerary.destinations.filter(id => id.toString() !== destinationId);
    await calculateCost(itinerary);
    await itinerary.save();
    const populated = await itinerary.populate('destinations', 'name priceRange images shortDescription');
    res.json({ success: true, data: populated, message: 'Destination removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error removing destination', error: error.message });
  }
};

// Delete itinerary
export const deleteItinerary = async (req, res) => {
  try {
    const userId = req.user.id;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }
    const itinerary = await Itinerary.findOneAndDelete({ _id: req.params.id, user: userId });
    if (!itinerary) return res.status(404).json({ success: false, message: 'Itinerary not found' });
    res.json({ success: true, message: 'Itinerary deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting itinerary', error: error.message });
  }
};

// Simplified itinerary generation
export const generateItinerary = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const { smart } = req.query; // New query param to trigger smart generation

  try {
    const existingItinerary = await Itinerary.findOne({ _id: id, user: userId });
    if (!existingItinerary) {
      return res.status(404).json({ success: false, message: 'Itinerary not found' });
    }

    const { startDate, endDate, destinations, budget } = existingItinerary;

    if (!startDate || !endDate || !destinations || destinations.length === 0) {
        return res.status(400).json({ success: false, message: 'Missing essential data (dates, destinations) for itinerary generation.' });
    }

    if (new Date(startDate) > new Date(endDate)) {
      return res.status(400).json({ success: false, message: 'Start date cannot be after the end date.' });
    }

    // --- Smart Plan Budget Allocation ---
    // Calculate total trip duration in days for budget distribution
    const tripDurationDays = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1;
    // Allocate a portion of the total budget for daily food/small activities (e.g., 15%)
    const dailyFoodBudget = budget > 0 ? (budget * 0.15) / tripDurationDays : 500; // Default to 500 ETB if no budget
    const lunchCost = Math.floor(dailyFoodBudget * 0.4); // 40% for lunch
    const dinnerCost = Math.floor(dailyFoodBudget * 0.6); // 60% for dinner

    // --- Create pools of realistic, varied activities ---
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

    // Smart Generation Logic
    let availablePackages = [];
    if (smart === 'true') {
      // 1. Find tours that are in the selected destinations
      const toursInDestinations = await Tour.find({ destination: { $in: destinations } }).select('_id');
      const tourIds = toursInDestinations.map(t => t._id);

      // 2. Find packages for those tours that are within budget
      availablePackages = await Package.find({
        tour: { $in: tourIds },
        price: { $lte: budget || 1000000 }, // Use budget or a high number
        isActive: true
      }).populate('tour', 'destination').sort({ price: -1 }); // Populate tour to get destination for matching
    }

    let remainingBudget = budget || 0;
    const usedPackageIds = new Set();

    while (currentDate <= new Date(endDate)) {
      const destId = destinations[(dayIndex - 1) % destinations.length];
      let dayPackages = [];
      let dayActivities = [];

      // If smart generation, try to add a package
      if (smart === 'true' && availablePackages.length > 0) {
        // 1. Add a suitable tour package
        for (let i = 0; i < availablePackages.length; i++) {
          const pkg = availablePackages[i];
          // Ensure the package matches the current day's destination and hasn't been used
          if (pkg.tour && pkg.tour.destination &&
            pkg.tour.destination.toString() === destId.toString() &&
            !usedPackageIds.has(pkg._id.toString()) && 
            pkg.price <= remainingBudget
          ) {
            dayPackages.push(pkg._id);
            usedPackageIds.add(pkg._id.toString());
            remainingBudget -= pkg.price;
            break; // Add one package per day for simplicity
          }
        }

        // 2. Add a varied set of daily activities by cycling through the hardcoded pools
        const morningActivity = morningActivitiesPool[(dayIndex - 1) % morningActivitiesPool.length];
        const afternoonActivity = afternoonActivitiesPool[(dayIndex - 1) % afternoonActivitiesPool.length];
        const eveningActivity = eveningActivitiesPool[(dayIndex - 1) % eveningActivitiesPool.length];

        dayActivities.push(morningActivity, afternoonActivity, eveningActivity);
      }

      days.push({ // push to days array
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

    // Recalculate cost after adding packages
    await calculateCost(existingItinerary);

    const itinerary = await Itinerary.findById(existingItinerary._id)
      .populate('destinations', 'name priceRange images shortDescription location')
      .populate({
        path: 'days',
        populate: [{ path: 'destination', select: 'name _id' }, { path: 'packages', model: 'Package' }]
      });
    
    res.status(201).json({ 
      success: true, 
      data: itinerary, 
      message: 'Itinerary generated successfully' 
    });

  } catch (error) {
    console.error(`[generateItinerary] Error generating itinerary for ID ${id}:`, error);
    res.status(500).json({ 
      success: false, 
      message: 'Error generating itinerary', 
      error: error.message 
    });
  }
};

// Add activity to specific day
export const addActivityToDay = async (req, res) => {
  try {
    const { itineraryId, dayNumber } = req.params;
    const { activityId, time, customActivity } = req.body;
    const userId = req.user.id;

    const itinerary = await Itinerary.findOne({ _id: itineraryId, user: userId });
    if (!itinerary) {
      return res.status(404).json({ success: false, message: 'Itinerary not found' });
    }

    const day = itinerary.days.find(d => d.day === parseInt(dayNumber));
    if (!day) {
      return res.status(404).json({ success: false, message: 'Day not found' });
    }

    let activity;
    if (activityId) {
      const activityDoc = await Activity.findById(activityId);
      if (!activityDoc) {
        return res.status(404).json({ success: false, message: 'Activity not found' });
      }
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
      // Directly use the data from the frontend form to create the sub-document
      activity = {
        name: customActivity.name,
        cost: customActivity.cost || 0,
        time: customActivity.time || '10:00 AM',
        type: customActivity.type || 'activity',
        duration: customActivity.duration || '1 hour',
        description: customActivity.description || '' // Handle the new notes/description field
      };
    }

    day.activities.push(activity);
    await itinerary.save();

    // Recalculate total cost
    await calculateCost(itinerary);

    // Repopulate the itinerary to ensure the frontend gets the latest data
    const populatedItinerary = await Itinerary.findById(itinerary._id).populate({
      path: 'days',
      populate: [
        { path: 'destination', select: 'name _id' },
        { path: 'packages', model: 'Package', populate: { path: 'provider', select: 'companyName' } },
      ]
    });

    const newActivity = day.activities[day.activities.length - 1];

    res.json({ 
      success: true, 
      data: populatedItinerary,
      newActivity: newActivity,
      message: 'Activity added successfully' 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error adding activity', 
      error: error.message 
    });
  }
};

// Remove activity from a specific day
export const removeActivityFromDay = async (req, res) => {
  try {
    const { itineraryId, dayNumber, activityId } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(activityId)) {
      return res.status(400).json({ success: false, message: 'Invalid activity ID' });
    }

    const itinerary = await Itinerary.findOne({ _id: itineraryId, user: userId });
    if (!itinerary) {
      return res.status(404).json({ success: false, message: 'Itinerary not found' });
    }

    const day = itinerary.days.find(d => d.day === parseInt(dayNumber));
    if (!day) {
      return res.status(404).json({ success: false, message: 'Day not found' });
    }

    // Remove the activity using its unique _id
    day.activities = day.activities.filter(act => act._id.toString() !== activityId);

    await itinerary.save();

    // Recalculate total cost
    await calculateCost(itinerary);

    // Repopulate the itinerary to ensure the frontend gets the latest data
    const populatedItinerary = await Itinerary.findById(itinerary._id).populate({
      path: 'days',
      populate: [
        { path: 'destination', select: 'name _id' },
        { path: 'packages', model: 'Package', populate: { path: 'provider', select: 'companyName' } },
      ]
    });

    res.json({ success: true, data: populatedItinerary, message: 'Activity removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error removing activity', error: error.message });
  }
};

// New controller to update a single activity
export const updateActivityInDay = async (req, res) => {
  try {
    const { itineraryId, dayNumber, activityId } = req.params;
    const updates = req.body; // e.g., { name: 'New Name', cost: 150 }
    const userId = req.user.id;

    const itinerary = await Itinerary.findOne({ _id: itineraryId, user: userId });
    if (!itinerary) {
      return res.status(404).json({ success: false, message: 'Itinerary not found' });
    }

    const day = itinerary.days.find(d => d.day === parseInt(dayNumber));
    if (!day) {
      return res.status(404).json({ success: false, message: 'Day not found' });
    }

    const activity = day.activities.id(activityId);
    if (!activity) {
      return res.status(404).json({ success: false, message: 'Activity not found in this day' });
    }

    // Apply updates to the found activity subdocument
    Object.assign(activity, updates);

    await itinerary.save();
    await calculateCost(itinerary);

    // Repopulate the itinerary to ensure the frontend gets the latest data
    const populatedItinerary = await Itinerary.findById(itinerary._id).populate({
      path: 'days',
      populate: [
        { path: 'destination', select: 'name _id' },
        { path: 'packages', model: 'Package', populate: { path: 'provider', select: 'companyName' } },
      ]
    });

    res.json({ success: true, data: populatedItinerary, message: 'Activity updated successfully' });

  } catch (error) {
    console.error(`[updateActivityInDay] Error:`, error);
    res.status(500).json({ success: false, message: 'Error updating activity', error: error.message });
  }
};

// Get suggested activities for a destination
export const getSuggestedActivities = async (req, res) => {
  try {
    const { destinationId } = req.params;
    const { interests, budget } = req.query;

    if (!mongoose.Types.ObjectId.isValid(destinationId)) {
      return res.status(400).json({ success: false, message: 'Invalid destination ID' });
    }

    let query = { destination: destinationId };
    if (interests) {
      query.category = { $in: interests.split(',') };
    }
    if (budget) {
      query.cost = { $lte: parseInt(budget) };
    }

    const activities = await Activity.find(query)
      .populate('destination', 'name')
      .limit(20)
      .sort({ rating: -1 });

    res.json({ 
      success: true, 
      data: activities 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching activities', 
      error: error.message 
    });
  }
};

// Update day schedule
export const updateDaySchedule = async (req, res) => {
  try {
    const { itineraryId, dayNumber } = req.params;
    const { activities, accommodation, transportation } = req.body;
    const userId = req.user.id;

    const itinerary = await Itinerary.findOne({ _id: itineraryId, user: userId });
    if (!itinerary) {
      return res.status(404).json({ success: false, message: 'Itinerary not found' });
    }

    const dayIndex = itinerary.days.findIndex(d => d.day === parseInt(dayNumber));
    if (dayIndex === -1) {
      return res.status(404).json({ success: false, message: 'Day not found' });
    }

    if (activities) itinerary.days[dayIndex].activities = activities;
    if (accommodation) itinerary.days[dayIndex].accommodation = accommodation;
    if (transportation) itinerary.days[dayIndex].transportation = transportation;

    await itinerary.save();
    await calculateCost(itinerary);

    // Repopulate the itinerary to ensure the frontend gets the latest data
    const populatedItinerary = await Itinerary.findById(itinerary._id).populate({
      path: 'days',
      populate: [
        { path: 'destination', select: 'name _id' },
        { path: 'packages', model: 'Package', populate: { path: 'provider', select: 'companyName' } },
      ]
    });

    res.json({ 
      success: true, 
      data: populatedItinerary, 
      message: 'Day schedule updated successfully' 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error updating schedule', 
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

    if (!mongoose.Types.ObjectId.isValid(packageId)) {
      return res.status(400).json({ success: false, message: 'Invalid package ID' });
    }

    const itinerary = await Itinerary.findOne({ _id: itineraryId, user: userId });
    if (!itinerary) {
      return res.status(404).json({ success: false, message: 'Itinerary not found' });
    }

    const day = itinerary.days.find(d => d.day === parseInt(dayNumber));
    if (!day) {
      return res.status(404).json({ success: false, message: 'Day not found' });
    }

    const pkg = await Package.findById(packageId);
    if (!pkg) {
      return res.status(404).json({ success: false, message: 'Package not found' });
    }

    // Handle multi-day packages
    const durationInDays = parseInt(pkg.duration) || 1;
    const startDayIndex = itinerary.days.findIndex(d => d.day === parseInt(dayNumber));

    if (startDayIndex === -1) {
      return res.status(404).json({ success: false, message: 'Start day not found' });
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

    // Populate for cost calculation and response
    const populatedItinerary = await Itinerary.findById(itinerary._id).populate({
        path: 'days',
        populate: [
          { path: 'destination', select: 'name _id' },
          { 
            path: 'packages', 
            model: 'Package', 
            populate: { path: 'tour', select: '_id' } // <-- CRITICAL FIX: Populate the tour field
        }
        ]
      });

    await calculateCost(populatedItinerary);

    res.json({ success: true, data: populatedItinerary, message: 'Package added successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error adding package', error: error.message });
  }
};

// Remove package from a specific day
export const removePackageFromDay = async (req, res) => {
  try {
    const { itineraryId, dayNumber, packageId } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(packageId)) {
      return res.status(400).json({ success: false, message: 'Invalid package ID' });
    }

    const itinerary = await Itinerary.findOne({ _id: itineraryId, user: userId });
    if (!itinerary) {
      return res.status(404).json({ success: false, message: 'Itinerary not found' });
    }

    const day = itinerary.days.find(d => d.day === parseInt(dayNumber));
    if (!day) {
      return res.status(404).json({ success: false, message: 'Day not found' });
    }

    // For a multi-day package, remove it from all days it might appear on.
    itinerary.days.forEach(d => {
      d.packages = d.packages.filter(id => id.toString() !== packageId);
    });

    await itinerary.save();

    // Populate for cost calculation and response
    const populatedItinerary = await Itinerary.findById(itinerary._id).populate({
        path: 'days',
        populate: [
          { path: 'destination', select: 'name _id' },
          { 
            path: 'packages', 
            model: 'Package', 
            populate: { path: 'tour', select: '_id' } // <-- CRITICAL FIX: Populate the tour field
        }
        ]
      });

    await calculateCost(populatedItinerary);

    res.json({ success: true, data: populatedItinerary, message: 'Package removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error removing package', error: error.message });
  }
};

// Create a new activity
export const createActivity = async (req, res) => {
  try {
    const { name, cost, duration, destination, type, category, time } = req.body;

    if (!name || !destination) {
      return res.status(400).json({ success: false, message: 'Name and destination are required' });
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
    res.status(201).json({ success: true, data: newActivity, message: 'Activity created' });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Error creating activity', error: error.message });
  }
};

// Get user itineraries (alias for getUserItineraries)
export const getItineraries = getUserItineraries;

// Get itinerary by ID (alias for getItineraryById)
export const getItinerary = getItineraryById;

// Toggle itinerary sharing
export const toggleItinerarySharing = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const itinerary = await Itinerary.findOne({ _id: id, user: userId });
    if (!itinerary) {
      return res.status(404).json({ success: false, message: 'Itinerary not found' });
    }

    // Toggle public status
    itinerary.isPublic = !itinerary.isPublic;

    // Generate a shareId if it's being made public and doesn't have one
    if (itinerary.isPublic && !itinerary.shareId) {
      itinerary.shareId = uuidv4();
    }

    await itinerary.save();

    res.json({
      success: true,
      message: `Itinerary is now ${itinerary.isPublic ? 'public' : 'private'}.`,
      data: {
        isPublic: itinerary.isPublic,
        shareId: itinerary.shareId
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating sharing status', error: error.message });
  }
};

// Get public itinerary by shareId
export const getPublicItineraryByShareId = async (req, res) => {
  try {
    const { shareId } = req.params;
    const itinerary = await Itinerary.findOne({ shareId: shareId, isPublic: true })
      .populate('destinations', 'name images shortDescription')
      .populate({
        path: 'days',
        populate: [
          { path: 'destination', select: 'name' },
          { path: 'packages', model: 'Package', populate: { path: 'provider', select: 'companyName' } }
        ]
      });

    if (!itinerary) return res.status(404).json({ success: false, message: 'Public itinerary not found' });
    res.json({ success: true, data: itinerary });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching public itinerary', error: error.message });
  }
};
