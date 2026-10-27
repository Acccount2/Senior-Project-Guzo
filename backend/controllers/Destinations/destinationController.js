import Destination from '../../models/Destinations/Destination.js';
import Category from '../../models/Destinations/Category.js';
import Location from '../../models/Destinations/Location.js';

// Get all destinations with filters, search, and pagination
export const getDestinations = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      region,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      minRating
    } = req.query;

    // Build filter object
    const filter = { isActive: true };
    
    if (category) filter.categories = { $in: [category] };
    if (region) filter.region = new RegExp(region, 'i');
    if (minRating) filter.ratingAvg = { $gte: parseFloat(minRating) };


    // Text search
    if (search) {
      filter.$text = { $search: search };
    }

    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const destinations = await Destination.find(filter)
      .populate('categories', 'name description icon')
      .populate('location', 'address city region latitude longitude')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Destination.countDocuments(filter);
    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      data: destinations,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: total,
        itemsPerPage: parseInt(limit),
        hasNextPage: parseInt(page) < totalPages,
        hasPrevPage: parseInt(page) > 1
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching destinations',
      error: error.message
    });
  }
};

// Get single destination by ID
export const getDestinationById = async (req, res) => {
  try {
    const destination = await Destination.findById(req.params.id)
      .populate('categories', 'name description icon')
      .populate('location', 'address city region latitude longitude');

    if (!destination) {
      return res.status(404).json({
        success: false,
        message: 'Destination not found'
      });
    }

    // Get similar destinations (same category, different destination)
    let categoryIds = [];
    if (Array.isArray(destination.categories)) {
      categoryIds = destination.categories.map(cat => cat._id);
    } else if (destination.categories && destination.categories._id) {
      categoryIds = [destination.categories._id];
    }
    const similarDestinations = await Destination.find({
      categories: { $in: categoryIds },
      _id: { $ne: destination._id },
      isActive: true
    })
      .populate('categories', 'name')
      .populate('location', 'city region')
      .limit(4)
      .sort({ ratingAvg: -1 });

    res.json({
      success: true,
      data: {
        ...destination.toObject(),
        similarDestinations
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching destination',
      error: error.message
    });
  }
};

// Create new destination
export const createDestination = async (req, res) => {
  try {
    const destination = new Destination(req.body);
    await destination.save();
    
    const populatedDestination = await Destination.findById(destination._id)
      .populate('categories', 'name description icon')
      .populate('location', 'address city region latitude longitude');

    res.status(201).json({
      success: true,
      data: populatedDestination,
      message: 'Destination created successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error creating destination',
      error: error.message
    });
  }
};

// Update destination
export const updateDestination = async (req, res) => {
  try {
    const destination = await Destination.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('categories', 'name description icon')
      .populate('location', 'address city region latitude longitude');

    if (!destination) {
      return res.status(404).json({
        success: false,
        message: 'Destination not found'
      });
    }

    res.json({
      success: true,
      data: destination,
      message: 'Destination updated successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error updating destination',
      error: error.message
    });
  }
};

// Delete destination
export const deleteDestination = async (req, res) => {
  try {
    const destination = await Destination.findByIdAndDelete(req.params.id);

    if (!destination) {
      return res.status(404).json({
        success: false,
        message: 'Destination not found'
      });
    }

    res.json({
      success: true,
      message: 'Destination deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting destination',
      error: error.message
    });
  }
};

// Get featured destinations (public)
export const getFeaturedDestinations = async (req, res) => {
  try {
    const { limit = 8 } = req.query;
    
    const featuredDestinations = await Destination.find({
      isFeatured: true,
      isActive: true
    })
      .populate('categories', 'name description icon')
      .populate('location', 'address city region latitude longitude')
      .sort({ featuredOrder: -1, createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: featuredDestinations
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching featured destinations', 
      error: error.message 
    });
  }
};
