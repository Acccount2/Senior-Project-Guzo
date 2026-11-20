// Provider side location service.
// Manages catalog locations owned by a provider.
// Each query carries the provider id so a provider can only reach their own locations.

import Location from '../../../models/catalog/Location.js';
import Destination from '../../../models/catalog/Destination.js';
import AppError from '../../../utils/AppError.js';

// Return all locations owned by the provider with optional region and text filters.
// Results are sorted using the supplied sortBy and sortOrder values.
export const getOwnLocations = async (providerId, query = {}) => {
  const { search, region, sortBy = 'createdAt', sortOrder = 'desc' } = query;

  const filter = { provider: providerId };

  if (region) filter.region = { $regex: region, $options: 'i' };

  // Search across city, region and address when a term is provided.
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

// Return one location by id while enforcing provider ownership.
// Throws an AppError when no matching location is found.
export const getOwnLocationById = async (id, providerId) => {
  const location = await Location.findOne({ _id: id, provider: providerId });

  if (!location) {
    throw new AppError('Location not found', 404);
  }

  return location;
};

// Create a location for the provider.
// The provider id is forced from the caller and cannot be overridden by the payload.
export const createOwnLocation = async (providerId, payload = {}) => {
  const location = new Location({ ...payload, provider: providerId });
  await location.save();

  return location;
};

// Update a location owned by the provider.
// Throws an AppError when no matching location is found.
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

// Delete a location owned by the provider.
// The delete is blocked while destinations still reference this location,
// and an AppError is thrown when the location does not exist.
export const deleteOwnLocation = async (id, providerId) => {
  // Block the delete when destinations still point at this location.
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
