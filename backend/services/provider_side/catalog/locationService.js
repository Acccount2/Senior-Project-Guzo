// services/provider_side/catalog/locationService.js
import Location from '../../../models/catalog/Location.js';
import Destination from '../../../models/catalog/Destination.js';
import AppError from '../../../utils/AppError.js';

// Get all own locations
export const getOwnLocations = async (providerId, query = {}) => {
  const { search, region, sortBy = 'createdAt', sortOrder = 'desc' } = query;

  const filter = { provider: providerId };

  if (region) filter.region = { $regex: region, $options: 'i' };

  if (search) {
    filter.$or = [
      { city: { $regex: search, $options: 'i' } },
      { region: { $regex: search, $options: 'i' } },
      { address: { $regex: search, $options: 'i' } }
    ];
  }

  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

  return Location.find(filter).sort(sortOptions);
};

// Get own location by ID
export const getOwnLocationById = async (id, providerId) => {
  const location = await Location.findOne({ _id: id, provider: providerId });

  if (!location) {
    throw new AppError('Location not found', 404);
  }

  return location;
};

// Create location
export const createOwnLocation = async (providerId, payload = {}) => {
  const location = new Location({ ...payload, provider: providerId });
  await location.save();

  return location;
};

// Update location
export const updateOwnLocation = async (id, providerId, payload = {}) => {
  const location = await Location.findOneAndUpdate(
    { _id: id, provider: providerId },
    payload,
    { new: true, runValidators: true }
  );

  if (!location) {
    throw new AppError('Location not found', 404);
  }

  return location;
};

// Delete location
export const deleteOwnLocation = async (id, providerId) => {
  // Check if location has destinations
  const destinationCount = await Destination.countDocuments({
    location: id,
    provider: providerId
  });

  if (destinationCount > 0) {
    throw new AppError('Cannot delete location with existing destinations', 400);
  }

  const location = await Location.findOneAndDelete({ _id: id, provider: providerId });

  if (!location) {
    throw new AppError('Location not found', 404);
  }

  return location;
};
