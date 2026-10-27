import Destination from '../../models/Destinations/Destination.js';
import Category from '../../models/Destinations/Category.js';
import Location from '../../models/Destinations/Location.js';

// Get all destinations (admin sees all, including inactive)
export const getAdminDestinations = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
       category,
      region,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      minPrice,
      maxPrice,
      minRating
    } = req.query;

    const filter = {}; 

    if (category) filter.categories = { $in: [category] };
    if (region) filter.region = new RegExp(region, 'i');

    if (search) {
      filter.$text = { $search: search };
    }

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
    res.status(500).json({ success: false, message: 'Error fetching destinations', error: error.message });
  }
};

// Get single destination by ID (admin)
export const getAdminDestinationById = async (req, res) => {
  try {
    const destination = await Destination.findById(req.params.id)
      .populate('categories', 'name description icon')
      .populate('location', 'address city region latitude longitude');

    if (!destination)
      return res.status(404).json({ success: false, message: 'Destination not found' });

    res.json({ success: true, data: destination });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching destination', error: error.message });
  }
};

// Create a new destination (admin/provider)
export const createAdminDestination = async (req, res) => {
  try {
    const images = req.files ? req.files.map(file => ({ url: file.path, alt: file.originalname, isPrimary: false })) : [];
    if (images.length > 0) {
      images[0].isPrimary = true; // Set the first uploaded image as primary
    }

    const destinationData = { ...req.body, images };
    // Parse stringified fields from FormData
    if (req.body.priceRange) destinationData.priceRange = JSON.parse(req.body.priceRange);
    if (req.body.features) destinationData.features = JSON.parse(req.body.features);

    const destination = new Destination(destinationData);
    await destination.save();

    const populatedDestination = await Destination.findById(destination._id)
      .populate('categories', 'name description icon')
      .populate('location', 'address city region latitude longitude');

    res.status(201).json({ success: true, data: populatedDestination, message: 'Destination created successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Error creating destination', error: error.message });
  }
};

// Update a destination (admin/provider)
export const updateAdminDestination = async (req, res) => {
  try {
    const updates = { ...req.body };

    // Handle new image uploads
    const newImages = req.files ? req.files.map(file => ({ url: file.path, alt: file.originalname })) : [];

    // Handle existing images sent from the frontend
    const existingImages = updates.existingImages ? JSON.parse(updates.existingImages) : [];
    updates.images = [...existingImages, ...newImages];
    delete updates.existingImages; // Clean up payload

    if (updates.priceRange) updates.priceRange = JSON.parse(updates.priceRange);
    if (updates.features) updates.features = JSON.parse(updates.features);
    const destination = await Destination.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    )
      .populate('categories', 'name description icon')
      .populate('location', 'address city region latitude longitude');

    if (!destination)
      return res.status(404).json({ success: false, message: 'Destination not found' });

    res.json({ success: true, data: destination, message: 'Destination updated successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Error updating destination', error: error.message });
  }
};

// Delete a destination (admin/provider)
export const deleteAdminDestination = async (req, res) => {
  try {
    const destination = await Destination.findByIdAndDelete(req.params.id);

    if (!destination)
      return res.status(404).json({ success: false, message: 'Destination not found' });

    res.json({ success: true, message: 'Destination deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting destination', error: error.message });
  }
};

// Get featured destinations
export const getFeaturedDestinations = async (req, res) => {
  try {
    const { limit = 6 } = req.query;
    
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
    res.status(500).json({ success: false, message: 'Error fetching featured destinations', error: error.message });
  }
};

// Toggle featured status
export const toggleFeaturedDestination = async (req, res) => {
  try {
    const { id } = req.params;
    const destination = await Destination.findById(id);

    if (!destination) {
      return res.status(404).json({ success: false, message: 'Destination not found' });
    }

    // Toggle featured status
    destination.isFeatured = !destination.isFeatured;
    
    // If featuring, set order to highest + 1, otherwise reset to 0
    if (destination.isFeatured) {
      const highestFeatured = await Destination.findOne({ isFeatured: true })
        .sort({ featuredOrder: -1 });
      destination.featuredOrder = highestFeatured ? highestFeatured.featuredOrder + 1 : 1;
    } else {
      destination.featuredOrder = 0;
    }

    await destination.save();

    const populatedDestination = await Destination.findById(destination._id)
      .populate('categories', 'name description icon')
      .populate('location', 'address city region latitude longitude');

    res.json({
      success: true,
      data: populatedDestination,
      message: `Destination ${destination.isFeatured ? 'featured' : 'unfeatured'} successfully`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error toggling featured status', error: error.message });
  }
};

// Update featured order
export const updateFeaturedOrder = async (req, res) => {
  try {
    const { destinations } = req.body; // Array of { id, featuredOrder }

    const updatePromises = destinations.map(({ id, featuredOrder }) =>
      Destination.findByIdAndUpdate(id, { featuredOrder }, { new: true })
    );

    await Promise.all(updatePromises);

    res.json({
      success: true,
      message: 'Featured order updated successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating featured order', error: error.message });
  }
};

// In your destinations routes
export const searchDestinationByName =  async (req, res) => {
  try {
    const { name } = req.query;
    const destination = await Destination.findOne({ 
      name: { $regex: name, $options: 'i' } 
    });
    res.json({ success: true, data: destination });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};