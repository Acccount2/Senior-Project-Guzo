import TourDeparture from '../../models/Destinations/TourDeparture.js';
import Package from '../../models/Destinations/Package.js';
import Tour from '../../models/Destinations/Tour.js';
import mongoose from 'mongoose';

// @desc    Get all departures for a package
// @route   GET /api/departures/package/:packageId
// @access  Public
export const getDeparturesByPackage = async (req, res) => {
  try {
    const { packageId } = req.params;
    const { startDate, endDate, status = 'available' } = req.query;

    if (!packageId) {
      return res.status(400).json({ success: false, message: 'Package ID is required' });
    }

    const filter = { package: packageId };
    
    if (status) filter.status = status;
    if (startDate) filter.date = { ...filter.date, $gte: new Date(startDate) };
    if (endDate) filter.date = { ...filter.date, $lte: new Date(endDate) };

    const departures = await TourDeparture.find(filter)
      .populate('package', 'name price duration')
      .populate('tour', 'title destination')
      .sort({ date: 1 });

    res.json({
      success: true,
      data: departures
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all departures for a tour
// @route   GET /api/departures/tour/:tourId
// @access  Public
export const getDeparturesByTour = async (req, res) => {
  try {
    const { tourId } = req.params;
    const { startDate, endDate, status = 'available' } = req.query;

    if (!tourId) {
      return res.status(400).json({ success: false, message: 'Tour ID is required' });
    }

    const filter = { tour: tourId };
    
    if (status) filter.status = status;
    if (startDate) filter.date = { ...filter.date, $gte: new Date(startDate) };
    if (endDate) filter.date = { ...filter.date, $lte: new Date(endDate) };

    const departures = await TourDeparture.find(filter)
      .populate('package', 'name price duration provider')
      .populate('tour', 'title destination')
      .sort({ date: 1 });

    res.json({
      success: true,
      data: departures
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a new departure
// @route   POST /api/admin/departures
// @access  Private/Admin
export const createDeparture = async (req, res) => {
  try {
    const { package: packageId, date, slots_available } = req.body;

    // Check if package exists
    const packageExists = await Package.findById(packageId);
    if (!packageExists) {
      return res.status(404).json({ success: false, message: 'Package not found' });
    }

    // Check if departure already exists for this package on this date
    const existingDeparture = await TourDeparture.findOne({
      package: packageId,
      date: new Date(date)
    });

    if (existingDeparture) {
      return res.status(400).json({ 
        success: false, 
        message: 'Departure already exists for this package on this date' 
      });
    }

    const departure = new TourDeparture({
      package: packageId,
      tour: packageExists.tour,
      date: new Date(date),
      slots_available: slots_available || packageExists.maxGroupSize,
      status: 'available'
    });

    await departure.save();

    const populatedDeparture = await TourDeparture.findById(departure._id)
      .populate('package', 'name price duration')
      .populate('tour', 'title destination');

    res.status(201).json({
      success: true,
      data: populatedDeparture,
      message: 'Departure created successfully'
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update a departure
// @route   PUT /api/admin/departures/:id
// @access  Private/Admin
export const updateDeparture = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const departure = await TourDeparture.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    )
      .populate('package', 'name price duration')
      .populate('tour', 'title destination');

    if (!departure) {
      return res.status(404).json({ success: false, message: 'Departure not found' });
    }

    res.json({
      success: true,
      data: departure,
      message: 'Departure updated successfully'
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete a departure
// @route   DELETE /api/admin/departures/:id
// @access  Private/Admin
export const deleteDeparture = async (req, res) => {
  try {
    const departure = await TourDeparture.findByIdAndDelete(req.params.id);

    if (!departure) {
      return res.status(404).json({ success: false, message: 'Departure not found' });
    }

    res.json({
      success: true,
      message: 'Departure deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all departures (admin)
// @route   GET /api/admin/departures
// @access  Private/Admin
export const getAllDepartures = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      package: packageId, 
      tour: tourId, 
      status,
      startDate,
      endDate,
      sortBy = 'date',
      sortOrder = 'asc'
    } = req.query;

    const filter = {};
    
    if (packageId) filter.package = packageId;
    if (tourId) filter.tour = tourId;
    if (status) filter.status = status;
    if (startDate) filter.date = { ...filter.date, $gte: new Date(startDate) };
    if (endDate) filter.date = { ...filter.date, $lte: new Date(endDate) };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [departures, total] = await Promise.all([
      TourDeparture.find(filter)
        .populate('package', 'name price duration provider')
        .populate('tour', 'title destination')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      TourDeparture.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: {
        departures,
        total,
        page: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Generate departures for a package
// @route   POST /api/admin/departures/generate
// @access  Private/Admin
export const generateDepartures = async (req, res) => {
  try {
    const { packageId, startDate, endDate, daysOfWeek = [], slotsPerDay = 1 } = req.body;

    const packageExists = await Package.findById(packageId);
    if (!packageExists) {
      return res.status(404).json({ success: false, message: 'Package not found' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const departures = [];

    for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
      // If specific days of week are specified, check if current day matches
      if (daysOfWeek.length > 0 && !daysOfWeek.includes(date.getDay())) {
        continue;
      }

      // Check if departure already exists
      const existingDeparture = await TourDeparture.findOne({
        package: packageId,
        date: new Date(date)
      });

      if (!existingDeparture) {
        for (let i = 0; i < slotsPerDay; i++) {
          departures.push({
            package: packageId,
            tour: packageExists.tour,
            date: new Date(date),
            slots_available: packageExists.maxGroupSize,
            status: 'available'
          });
        }
      }
    }

    if (departures.length === 0) {
      return res.json({
        success: true,
        message: 'No new departures to create',
        data: []
      });
    }

    const createdDepartures = await TourDeparture.insertMany(departures);

    res.status(201).json({
      success: true,
      data: createdDepartures,
      message: `${createdDepartures.length} departures created successfully`
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
