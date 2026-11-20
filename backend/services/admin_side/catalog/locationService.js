// Location service.
// Handles creation, update and deletion of location records with a safety
// check that blocks deleting a location still used by destinations.
import Location from '../../../models/catalog/Location.js';
import Destination from '../../../models/catalog/Destination.js';
import AppError from '../../../utils/AppError.js';

// Create a location from the supplied payload and return the saved document.
export const createLocation = async (payload) => {
  const location = new Location(payload);
  await location.save();

  return location;
};

// Update a location by id and return the updated document.
// Throws an AppError when the location is missing.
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

// Delete a location by id after confirming no destination still references it.
// Throws an AppError when the location is in use or missing.
export const deleteLocation = async (id) => {
  // Block the delete while linked destinations exist.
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
