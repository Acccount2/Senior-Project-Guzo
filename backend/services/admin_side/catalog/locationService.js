// services/destinations/locationService.js
import Location from '../../../models/catalog/Location.js';
import Destination from '../../../models/catalog/Destination.js';
import AppError from '../../../utils/AppError.js';

// Create new location
export const createLocation = async (payload) => {
  const location = new Location(payload);
  await location.save();

  return location;
};

// Update location
export const updateLocation = async (id, payload) => {
  const location = await Location.findByIdAndUpdate(
    id,
    payload,
    { new: true, runValidators: true }
  );

  if (!location) {
    throw new AppError('Location not found', 404);
  }

  return location;
};

// Delete location
export const deleteLocation = async (id) => {
  // Check if location has destinations
  const destinationCount = await Destination.countDocuments({
    location: id
  });

  if (destinationCount > 0) {
    throw new AppError('Cannot delete location with existing destinations', 400);
  }

  const location = await Location.findByIdAndDelete(id);

  if (!location) {
    throw new AppError('Location not found', 404);
  }

  return location;
};
