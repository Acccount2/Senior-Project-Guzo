// Destination service.
// Provides plain create, update and delete helpers for destination records
// and always returns the record with its categories and location populated.
import Destination from '../../../models/catalog/Destination.js';
import AppError from '../../../utils/AppError.js';

// Create a destination and return it with its relations populated.
export const createDestination = async (payload) => {
  const destination = new Destination(payload);
  await destination.save();

  const populatedDestination = await Destination.findById(destination._id)
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude');

  return populatedDestination;
};

// Update a destination by id and return it with its relations populated.
// Throws an AppError when the destination is missing.
export const updateDestination = async (id, payload) => {
  const destination = await Destination.findByIdAndUpdate(
    id,
    payload,
    { new: true, runValidators: true }
  )
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude');

  if (!destination) {
    throw new AppError('Destination not found', 404);
  }

  return destination;
};

// Delete a destination by id.
// Throws an AppError when the destination is missing.
export const deleteDestination = async (id) => {
  const destination = await Destination.findByIdAndDelete(id);

  if (!destination) {
    throw new AppError('Destination not found', 404);
  }

  return destination;
};
