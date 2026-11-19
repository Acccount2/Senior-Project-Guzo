// services/destinations/destinationService.js
import Destination from '../../../models/catalog/Destination.js';
import AppError from '../../../utils/AppError.js';

// Create a destination and return it with populated relations
export const createDestination = async (payload) => {
  const destination = new Destination(payload);
  await destination.save();

  const populatedDestination = await Destination.findById(destination._id)
    .populate('categories', 'name description icon')
    .populate('location', 'address city region latitude longitude');

  return populatedDestination;
};

// Update a destination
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

// Delete a destination
export const deleteDestination = async (id) => {
  const destination = await Destination.findByIdAndDelete(id);

  if (!destination) {
    throw new AppError('Destination not found', 404);
  }

  return destination;
};
